"""Read-only ADAM candle publisher for an existing MT5 terminal."""
import argparse
import importlib
import json
import math
import operator
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

MAX_CANDLES = 300
MAX_BODY = 65536
INTERVALS = {5: 'TIMEFRAME_M5', 60: 'TIMEFRAME_H1', 240: 'TIMEFRAME_H4'}
SYMBOLS = {'XAU/USD': 'XAUUSD', 'XCU/USD': 'XCUUSD'}
TOKEN_ENV = 'ADAM_FEED_TOKEN'


class BridgeError(Exception):
    """Redacted operational error safe to print."""


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def validate_scope(symbol, broker_symbol, interval, count):
    if symbol not in SYMBOLS or type(interval) is not int or interval not in INTERVALS:
        raise BridgeError('Choose XAU/USD or XCU/USD and an interval of 5, 60 or 240 minutes.')
    if type(count) is not int or not 1 <= count <= MAX_CANDLES:
        raise BridgeError('Candle count must be between 1 and 300.')
    if (not isinstance(broker_symbol, str)
            or not re.fullmatch(r'[A-Za-z0-9_.#-]{6,32}', broker_symbol)
            or not broker_symbol.upper().startswith(SYMBOLS[symbol])):
        raise BridgeError('Enter the exact MT5 ticker for that instrument, including any broker suffix.')


def endpoint_for(base, *, allow_local_http=False):
    if not isinstance(base, str) or len(base) > 2048 or not base or re.search(r'[\x00-\x20\x7f\\]', base):
        raise BridgeError('Set the trusted HTTPS relay origin.')
    try:
        parsed = urllib.parse.urlsplit(base)
        host = parsed.hostname
        _ = parsed.port
    except ValueError:
        raise BridgeError('Invalid relay origin.') from None
    loopback = host in ('localhost', '127.0.0.1', '::1')
    if (not host or parsed.username is not None or parsed.password is not None
            or parsed.path not in ('', '/') or parsed.query or parsed.fragment
            or not (parsed.scheme == 'https' or allow_local_http and loopback and parsed.scheme == 'http')):
        raise BridgeError('Use an HTTPS origin without credentials, path, query or fragment.')
    return parsed.scheme + '://' + parsed.netloc + '/api/v1/feed'


def validated_token(value):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9._~+/-]{20,512}={0,3}', value):
        raise BridgeError('Set the dedicated relay bearer in ADAM_FEED_TOKEN (never use an MT5 password).')
    return value


def read_candles(mt5, symbol, interval, broker_symbol, count=MAX_CANDLES, *, now=None):
    validate_scope(symbol, broker_symbol, interval, count)
    if now is None:
        now = time.time()
    span = interval * 60
    initialized = False
    try:
        initialized = bool(mt5.initialize())  # Never use login, password or an account-related API.
        if not initialized:
            raise BridgeError('Could not connect to MT5. Open the intended terminal and verify it is signed in.')
        if not mt5.symbol_select(broker_symbol, True):
            raise BridgeError('The exact MT5 ticker is unavailable. Check Market Watch, including its suffix.')
        # MT5 calls index zero the current candle. Skip it even if the market is idle.
        rows = mt5.copy_rates_from_pos(broker_symbol, getattr(mt5, INTERVALS[interval]), 1, count)
        if rows is None or not 0 < len(rows) <= count:
            raise BridgeError('No bounded candle history returned. Open that chart in MT5 and retry.')
        series = []
        seen = set()
        for row in rows:
            t = operator.index(row['time'])
            if t <= 0 or t in seen:
                raise BridgeError('MT5 returned duplicate or invalid candle timestamps.')
            seen.add(t)
            if t + span > now:
                continue
            op, high, low, close = prices = [float(row[k]) for k in ('open', 'high', 'low', 'close')]
            if not all(math.isfinite(p) and p > 0 for p in prices) or not low <= min(op, close) <= max(op, close) <= high:
                raise BridgeError('MT5 returned invalid OHLC values; nothing was sent.')
            series.append([t, op, high, low, close])
        if not series:
            raise BridgeError('No closed candles were available; nothing was sent.')
        return {'symbol': symbol, 'interval': interval, 'brokerSymbol': broker_symbol,
                'series': sorted(series, key=lambda x: x[0])}
    except BridgeError:
        raise
    except Exception:
        raise BridgeError('Could not read the requested MT5 history; nothing was sent.') from None
    finally:
        if initialized:
            try:
                mt5.shutdown()
            except Exception:
                pass


def post_candles(endpoint, token, payload, *, transport=None):
    body = json.dumps(payload, ensure_ascii=True, allow_nan=False, separators=(',', ':')).encode('ascii')
    if len(body) > MAX_BODY:
        raise BridgeError('Candle payload exceeds the relay size limit.')
    request = urllib.request.Request(endpoint, data=body, method='POST', headers={
        'Accept': 'application/json', 'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
    })
    transport = transport or urllib.request.build_opener(NoRedirect()).open
    try:
        with transport(request, timeout=10) as response:
            if not 200 <= response.status < 300:
                raise BridgeError('The relay rejected the request.')
    except urllib.error.HTTPError as error:
        code = error.code
        error.close()
        raise BridgeError('The relay rejected the request (HTTP %d).' % code) from None
    except BridgeError:
        raise
    except Exception:
        raise BridgeError('The relay could not be reached or did not respond in time.') from None


def main(argv=None, *, env=None, mt5=None, transport=None, now=None, allow_local_http=False, stdout=None, stderr=None, sleeper=time.sleep):
    env = os.environ if env is None else env
    stdout = sys.stdout if stdout is None else stdout
    stderr = sys.stderr if stderr is None else stderr
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--base', help='trusted HTTPS relay origin; defaults to ADAM_FEED_BASE')
    ap.add_argument('--symbol', required=True, choices=SYMBOLS)
    ap.add_argument('--broker-symbol', required=True, help='exact symbol as shown in the terminal')
    ap.add_argument('--interval', type=int, required=True, choices=INTERVALS, help='candle duration in minutes')
    ap.add_argument('--count', type=int, default=MAX_CANDLES)
    ap.add_argument('--repeat', type=int, metavar='SECONDS', help='keep the terminal open and recheck every 15–300 seconds')
    args = ap.parse_args(argv)
    try:
        if args.repeat is not None and not 15 <= args.repeat <= 300:
            raise BridgeError('Repeat interval must be 15–300 seconds.')
        validate_scope(args.symbol,args.broker_symbol,args.interval,args.count)
        endpoint = endpoint_for(args.base or env.get('ADAM_FEED_BASE'), allow_local_http=allow_local_http)
        token = validated_token(env.get(TOKEN_ENV))
        if mt5 is None:
            try:
                mt5 = importlib.import_module('MetaTrader5')
            except (ImportError, OSError):
                raise BridgeError('The MetaTrader5 Python package or its Windows runtime is missing.') from None
        last_sent = None
        while True:
            delay = args.repeat
            try:
                payload = read_candles(mt5,args.symbol,args.interval,args.broker_symbol,args.count,now=now)
                if payload['series'] != last_sent:
                    post_candles(endpoint,token,payload,transport=transport)
                    last_sent = payload['series']
                    print('ADAM bridge: %d closed UTC candles sent (%s, %d min).' %
                          (len(last_sent),args.symbol,args.interval),file=stdout)
            except BridgeError as error:
                if not args.repeat or any(f'HTTP {code}' in str(error) for code in (400,401,403,404,413)):
                    raise
                print('ADAM bridge:', error, file=stderr)
                delay = max(60,args.repeat)
            if not args.repeat:
                return 0
            sleeper(delay)
    except BridgeError as error:
        print('ADAM bridge:', error, file=stderr)
        return 1
    except KeyboardInterrupt:
        return 0


if __name__ == '__main__':
    raise SystemExit(main())
