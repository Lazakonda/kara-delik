import contextlib
import io
import json
import unittest
import urllib.error

from mt5_bridge import BridgeError, endpoint_for, main, post_candles, read_candles

NOW = 1800000000
TOKEN = 'test-token-use-only-in-mocks-123'


def row(t, **overrides):
    return dict(time=t, open=3761.123, high=3763.2, low=3760.9, close=3762.125, **overrides)


class MT:
    TIMEFRAME_M5, TIMEFRAME_H1, TIMEFRAME_H4 = 'm5', 'h1', 'h4'

    def __init__(self, rows=None, connect=True):
        self.rows = [row(NOW - 3600)] if rows is None else rows
        self.connect = connect
        self.calls = []

    def initialize(self):
        self.calls.append(('initialize',))
        return self.connect

    def symbol_select(self, code, on):
        self.calls.append(('symbol_select', code, on))
        return True

    def copy_rates_from_pos(self, *args):
        self.calls.append(('copy_rates_from_pos', *args))
        return self.rows

    def shutdown(self):
        self.calls.append(('shutdown',))


class BridgeTests(unittest.TestCase):
    def test_exact_cli_payload(self):
        mt = MT([row(NOW - 3600), row(NOW), row(NOW - 7200)])
        out, err = io.StringIO(), io.StringIO()
        def sender(req, *, timeout):
            self.assertEqual(req.full_url, 'https://example.test/api/v1/feed')
            self.assertEqual(req.method, 'POST')
            self.assertEqual(req.get_header('Authorization'), 'Bearer ' + TOKEN)
            self.assertEqual(timeout, 10)
            data = json.loads(req.data)
            self.assertEqual(list(data), ['symbol', 'interval', 'brokerSymbol', 'series'])
            self.assertEqual(data['interval'], 60)
            self.assertEqual(data['symbol'], 'XAU/USD')
            self.assertEqual(data['brokerSymbol'], 'XAUUSDm')
            self.assertEqual(data['series'], [[t,3761.123,3763.2,3760.9,3762.125] for t in (NOW-7200,NOW-3600)])
            class R:
                status = 204
            return contextlib.nullcontext(R())
        argv = ['--symbol','XAU/USD','--broker-symbol','XAUUSDm','--interval','60','--count','3']
        env = {'ADAM_FEED_BASE':'https://example.test/','ADAM_FEED_TOKEN':TOKEN}
        self.assertEqual(main(argv,env=env,mt5=mt,transport=sender,now=NOW,stdout=out,stderr=err),0)
        self.assertIn('2 closed UTC candles',out.getvalue())
        self.assertNotIn(TOKEN, out.getvalue()+err.getvalue())
        self.assertEqual(mt.calls,[('initialize',),('symbol_select','XAUUSDm',True),
                         ('copy_rates_from_pos','XAUUSDm','h1',1,3),('shutdown',)])

    def test_repeat_sends_only_changed_closed_batches(self):
        mt = MT([row(NOW - 7200)])
        sends, waits = [], []
        def sender(req, *, timeout):
            sends.append(json.loads(req.data))
            return contextlib.nullcontext(type('Response', (), {'status': 204})())
        def sleeper(delay):
            waits.append(delay)
            if len(waits) == 2:
                mt.rows = [row(NOW - 3600)]
            if len(waits) == 3:
                raise KeyboardInterrupt()
        argv = ['--symbol','XAU/USD','--broker-symbol','XAUUSDm','--interval','60','--repeat','30']
        env = {'ADAM_FEED_BASE':'https://example.test/','ADAM_FEED_TOKEN':TOKEN}
        self.assertEqual(main(argv,env=env,mt5=mt,transport=sender,now=NOW,
                              stdout=io.StringIO(),stderr=io.StringIO(),sleeper=sleeper),0)
        self.assertEqual(waits,[30,30,30])
        self.assertEqual([batch['series'][0][0] for batch in sends],[NOW-7200,NOW-3600])

    def test_failed_initialization_and_invalid_rows(self):
        for rows in ([row(NOW)], [row(NOW-3600),row(NOW-3600)],
                     [{**row(NOW-3600),'low':float('nan')}], [{**row(NOW-3600),'high':3700}], []):
            mock=MT(rows)
            with self.assertRaises(BridgeError):
                read_candles(mock,'XAU/USD',60,'XAUUSDm',now=NOW)
            self.assertEqual(mock.calls[-1],('shutdown',))
        no_terminal=MT(connect=False)
        with self.assertRaises(BridgeError):
            read_candles(no_terminal,'XAU/USD',60,'XAUUSDm',now=NOW)
        self.assertEqual(no_terminal.calls,[('initialize',)])

    def test_copper_scope_and_bounds(self):
        fixture = [row(NOW - 14400*(i+1)) for i in range(300)]
        good=read_candles(MT(fixture),'XCU/USD',240,'XCUUSD.pro',now=NOW)
        self.assertEqual(good['brokerSymbol'],'XCUUSD.pro')
        self.assertEqual(len(good['series']),300)
        for scope in [('XCU/USD',240,'COPPERUSDT',1),('XAU/USD',60,'XCUUSDm',1),
                      ('COPPERUSDT',60,'COPPERUSDT',1),('XAU/USD',1,'XAUUSDm',1),('XAU/USD',60,'XAUUSDm',301)]:
            mock=MT()
            with self.assertRaises(BridgeError):
                read_candles(mock,*scope,now=NOW)
            self.assertFalse(mock.calls)

    def test_origin_and_http_opt_in_only_in_tests(self):
        for base in ['http://localhost:8080','http://external.test','https://user:pass@test',
            'https://example.test/api','https://example.test?x=1','https://example.test/#secret',
            'https://bad.test\\@expected.test','https://example.test\n']:
            with self.assertRaises(BridgeError):
                endpoint_for(base)
        self.assertEqual(endpoint_for('http://localhost:8080/',allow_local_http=True),
                         'http://localhost:8080/api/v1/feed')
        with self.assertRaises(BridgeError):
            endpoint_for('http://external.test',allow_local_http=True)

    def test_http_failure_is_redacted(self):
        def fail(req, timeout):
            raise urllib.error.HTTPError(req.full_url,302,TOKEN,{'Location':'https://other.test'},None)
        with self.assertRaisesRegex(BridgeError, r'HTTP 302') as cm:
            post_candles('https://example.test/api/v1/feed',TOKEN,{},transport=fail)
        self.assertNotIn(TOKEN,str(cm.exception))
        self.assertIsNone(cm.exception.__cause__)

if __name__ == '__main__':
    unittest.main()
