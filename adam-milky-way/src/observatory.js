import {readScenarioRequest} from './adam-scenario-request.js?v=99786';
import {auditCopy,auditEvidenceCopy,auditWindowCopy,auditTriggerCopy,auditExitCopy,auditRetestCopy,auditDataCopy,recheckReadinessCopy} from './adam-context-copy.js?v=99753';
import {auditPrior,inspectPriorWindow,inspectRecheckReadiness} from './adam-scenario-context.js?v=99723';
import {createScenarioScan,measureVisibleHistoricalReading,measureShortVisibleReading,measureGappedVisibleReading,validVisibleReadingSample,scenarioReadDataBlock} from './adam-scenario-study.js?v=99776';
import {depthCopy} from './adam-chart-depth.js?v=99720';
import {scenarioSelection,scenarioFrame,paintScenario,studyAnswer,studyReviewAnswer,studyWaitingReason,studyEvidenceAnswer,studyInvalidation,studyFilteredOptions,studyScoredAlternatives,studySourceAnswer,studyClosedAgeAnswer,studyFreshnessAnswer,studyRiskDistanceAnswer,studyLevelBasisAnswer,studyTriggerDistanceAnswer,studyTriggerQualityAnswer,studyRecapAnswer} from './adam-scenario-view.js?v=99792';
import {readIndicatorDialogue,indicatorChoiceText} from './adam-indicator-dialogue.js?v=99758';
import {readAdamJournalAccess,adamJournalRows} from './adam-journal-access.js?v=99649';
import {readAdamWorkshopRun,adamWorkshopRunGate} from './adam-workshop-run.js?v=99648';
import {readAdamChartTab} from './adam-chart-tabs.js?v=99647';
import {readAdamCandleCsvIntent,buildAdamCandleCsv} from './adam-candle-csv.js?v=99644';
import {downloadAdamCsv} from './adam-report-csv.js?v=99644';
import {readAdamAnchorDrawing,isAdamAnchorFailureQuestion,isAdamAnchorVisibilityQuestion,isAdamAnchorDetailQuestion,isAdamDrawingKeepAmbiguous,readAdamOwnAnchorVisibilityEdit,proveAdamAnchorDrawing,anchorDrawingItem} from './adam-anchor-drawing.js?v=99663';
import {readAdamSavedDrawingIntent,readAdamDrawingOwnership,adamDrawingOwnershipRows} from './adam-saved-drawing-intent.js?v=99663';
import {evaluateConditionalBreak} from './adam-conditional-break.js?v=99644';
import {testAverage,averageReport,createLayerHistory,normalizeAdam,adamRequest,hasSplitAdamNegation,readAdamCommandExplanation,readAdamRemovalQualifier,wantsTradePlan,isChartSummary,verifiedBlock,averageSeries,crosses,shortSetup} from './adam-conversation.js?v=99663';
import {createAppearancePrefs,axisCandleLabel,normalizeAppearance} from './chart-appearance-prefs.js?v=99575';
import {mountChartAppearancePanel} from './chart-appearance-panel.js?v=99575';
import {createScopedLayerMask,mountChartObjectTree} from './chart-object-tree.js?v=99574';
import {mountCandleDataView} from './candle-data-view.js?v=99573';
import {mountEconomicCalendar} from './economic-calendar-view.js?v=99572';
import {renderWatchListCards} from './watch-list-cards.js?v=99569';
import {privateWatchSummary,watchSparkline} from './watchlist-evidence.js?v=99569';
import {mountChartTabs} from './chart-tabs-view.js?v=99647';
import {mountChartSelectPopover} from './chart-select-popover.js?v=99566';
import {readAdamMarketCompare,adamComparableReturns} from './adam-market-compare.js?v=99565';
import {readScanSymbolCoverage,formatScanSymbolCoverage} from './adam-scan-symbol-coverage.js?v=99656';
import {asksAdamScanCoverage,formatAdamScanCoverage} from './adam-scan-coverage.js?v=99655';
import {readAdamScanOrWorkspace,formatAdamScanSnapshot} from './adam-scan-chat.js?v=99565';
import {fxSelection,fxReport} from './adam-fx-reading.js?v=99723';
import {readAdamWatchLevelIntent} from './adam-watch-level-intent.js?v=99723';
import {readSlopedChannelDrawing,readPreviousSlopedChannelDrawing,slopedChannelPlotItems,readFxChannelDrawing,fxChannelPlotItems} from './sloped-channel.js?v=99723';
import {readAdamExplicitChartPeriod} from './adam-explicit-chart-period.js?v=99663';
import {readAdamSymbolSwitch,adamSymbolSwitchReceipt,readAdamMetalCatalog} from './adam-symbol-intent.js?v=99663';
import {createGuidedPlayback,paintGuidedPlot,plotSpace,sameSetup,isAdamStructureRequest,structureExamples,readAdamOverlayRemoval,isAdamClearChart} from './adam-guided-plot.js?v=99792';
import {readWorkspaceAction,tools as adamTools,queries as adamQueries} from './adam-local.js?v=99697';
import {readAdamImageQuestion,readAdamImageReading,formatAdamImageReading} from './adam-image-reading.js?v=99539';
import {isAdamResearchPreflight,readAdamResearchPreflight,formatAdamResearchPreflight} from './adam-research-preflight.js?v=99531';
import {readAdamBreakRow,pinAdamBreakRow,currentPinnedAdamBreak,readAdamBreakExplanation,readAdamBreakConfirmation,formatAdamBreakExplanation,recheckAdamFocusedBreak,pinAdamFocusedBreak} from './adam-break-selection.js?v=99663';
import {isAdamMultiBreakInventory,readAdamBreakInventory,verifiedAdamBreakInventory,formatAdamBreakInventory} from './adam-break-inventory.js?v=99521';
import {formatClosedAlarmReference} from './adam-alert-preview-reference.js?v=99520';
import {isAdamScopedMemoryRead,readAdamScopedMemory,formatAdamScopedMemory} from './adam-scoped-memory-read.js?v=99514';
import {isAdamAlarmDiagnosis,alarmPauseReason,formatAlarmDiagnosis} from './adam-alert-diagnosis.js?v=99513';
import {isAdamAlertConfirmation,isAdamAlertRemoval,confirmAdamAlert} from './adam-alert-confirm.js?v=99661';
import {readScopedAdamAlertDraft,readAdamAlertModeReply,finishAdamAlertMode,evaluateAdamAlertDraft,formatAdamAlertDraft} from './adam-alert-preview.js?v=99519';
import {isAdamAlertStatus,formatAdamAlertStatus} from './adam-alert-status.js?v=99512';
import {readSmaCrossQuestion,adamSmaCrossEvidence,formatAdamSmaCross} from './adam-sma-cross-reading.js?v=99762';
import {readAdamRsiAtrQuestion,adamRsiAtrEvidence,formatAdamRsiAtrReading} from './adam-rsi-atr-reading.js?v=99762';
import {readAdamSmaQuestion,adamSmaEvidence,formatAdamSmaReading} from './adam-sma-reading.js?v=99762';
import {closedSmaSeries,paintClosedSmaLine} from './closed-sma-series.js?v=99503';
import {readAdamLayerCommand,readAdamLayerStatus,isAdamLayerStatusFollowup,readAdamLayerCheckSequence,readAdamIndicatorFavorite,readAdamIndicatorPreset,readAdamCustomPeriods,isAdamCustomSetupQuestion,unspecifiedSmaDirection,readSmaChoice,readLayerState,canApplyAdamLayer} from './adam-layer-command.js?v=99663';
import {isAdamLayerInventory,chartLayerInventory} from './adam-layer-inventory.js?v=99501';
import {createAdamLocalStatReports} from './adam-local-stat-reports.js?v=99497';
import {isAdamStatEvidence,formatAdamStatEvidence} from './adam-stat-evidence.js?v=99495';
import {readScopedAdamStatistic} from './adam-scoped-statistics.js?v=99631';
import {studyClosedStreak,formatClosedStreak} from './adam-streak-study.js?v=99493';
import {candleDirectionStats,formatCandleDirectionStats} from './adam-candle-statistics.js?v=99492';
import {isAdamClosedCandleReading,readAdamClosedCandleIntent,readAdamCloseCorrection,isAdamScopedCandleField,readAdamClosedCandle,formatAdamClosedCandle,isAdamCandleComparisonQuery,readAdamCandleComparisonChoice,compareAdamClosedCandles,formatAdamClosedCandleComparison,isAdamCandleStateQuestion,formatAdamCandleState} from './adam-closed-candle-reading.js?v=99762';
import {isAdamEntryDiagnosis,explainAdamEntryStatus} from './adam-entry-diagnosis.js?v=99488';
import {readAdamChannelAttempts,adamChannelAttempts} from './adam-channel-attempts.js?v=99487';
import {isAdamChannelSummary,adamChannelSummary} from './adam-channel-summary.js?v=99485';
import {isFvgRowWording,parseFvgRowSelection,pinFvgRow,currentPinnedFvgRow} from './adam-fvg-selection.js?v=99484';
import {isMultiFvgRequest,readFvgInventory,verifiedFvgInventory} from './adam-fvg-inventory.js?v=99759';
import {isAdamChartDataQuestion,adamChartDataRows,adamPreviousUtcRanges,isAdamLiveQuoteQuestion,adamLiveQuoteRows,isAdamChartIdentityQuestion,adamChartIdentityText,readAdamDataTimingQuestion,adamDataTimingRows} from './adam-chart-data-question.js?v=99663';
import {isAdamResearchCompareSummary,compareSummaryRows} from './adam-research-compare-summary.js?v=99479';
import {readResearchCompareIntent,prepareAdamResearchPair,sameResearchPreview} from './adam-research-compare-intent.js?v=99478';
import {isAdamHistorySummary,adamReviewStats,formatAdamReviewSummary} from './adam-history-summary.js?v=99476';
import {explainAdamMark} from './adam-teach.js?v=99473';
import {adamPlanEvidence} from './adam-plan-evidence.js?v=99472';
import {describeBreakEvidence} from './adam-break-evidence.js?v=99469';
import {adamBreakFilter,filterAdamBreakMarks} from './adam-break-filter.js?v=99470';
import {previousAdamChartTopic,refersToAdamChartTopic,adamChartDrawingProof} from './adam-chart-reference.js?v=99663';
import {describeFvgEvidence,fvgEvidenceLabels} from './adam-fvg-evidence.js?v=99543';
import {readAdamFvgFollowup,readAdamListedFvgFirstTouch,pinAdamFvgFollowup,recheckAdamFvgFollowup,formatAdamFvgFirstTouch} from './adam-fvg-followup.js?v=99760';
import {chartPresentations,mountChartPresentations,heikinAshiBars} from './chart-presentation.js?v=99568';
import {paintPriceView,priceViewGeometry} from './chart-price-views.js?v=99568';
import {symbolBadge} from './symbol-badges.js?v=99455';
import {mountChartGestures,mountTouchPriceAxis,chartGestureZone,scaleChartPrices,chartPan} from './chart-gestures.js?v=99735';
import {fetchExtraChartBars,isExtraChartPeriod,chartPeriodBaseMinutes,mountChartPeriods} from './chart-periods.js?v=99663';
import {freezeRegressionSelection} from './chart-object-geometry.js?v=99558';
import {observeChartOnlyPeriod} from './adam-observe-period.js?v=99663';
import {createMarketDrawingState,marketDrawingScope,mountMarketDrawingTools,paintManualMarketDrawings} from './manual-market-drawings.js?v=99657';
import {adamLayerTransaction} from './adam-layer-transaction.js?v=99644';
import {adamScenarioProof,adamScenarioProofResult} from './adam-decision-proof.js?v=99644';
import {chartObjects,readAdamChartObject,readAdamChartObjectRemoval,readAdamChartClarification} from './chart-object-catalog.js?v=99657';
import {mountChartOrbit} from './chart-orbit-menu.js?v=99657';
import {mountSavedDrawingsPanel} from './saved-drawings-panel.js?v=99663';
import {mountChartIndicatorToolbar,mountChartPlotDetails} from './chart-indicator-toolbar.js?v=99658';
import {mountWorkbench,mountChartWorkspace} from './workbench-shell.js?v=99644';
import { mountPairWorkspace } from './chart-pair-workspace.js?v=99663';
import {isAdamHelp,adamHelpLines} from './adam-help.js?v=99586';
import {guardedAdamIntent} from './adam-intent-guard.js?v=99663';
import {adamChartStudy,adamTermExplanations,pickAdamStudyMark,readAdamReadOnlyStudy} from './adam-chart-action.js?v=99663';
import {isAdamSpiderDraw} from './adam-spider-command.js?v=99631';
import {mountChartReadingDock} from './chart-reading-dock.js?v=99723';
import {adamPlotScope,adamProjectedRoles,adamPlotVerdict} from './adam-plot-contract.js?v=99545';
import {readAdamTradeStyle,readAdamStyleInterval,isAdamStyleDraw} from './adam-trade-style.js?v=99546';
import {readAdamImageMarketAction,describeAdamImageMarketTarget} from './adam-image-market-action.js?v=99547';
import {createAdamLocalContext} from './adam-local-context.js?v=99491';
import {mountChartQuickTools} from './chart-quick-tools.js?v=99436';
import {auditBreakoutFilters,appendBreakoutFilterAudit} from './breakout-filter-audit.js?v=99341';
import {compareBreakoutContext,appendBreakoutComparison} from './breakout-context.js?v=99214';
import { marketSearchKey, marketSearchMatches, resolveChartQuestion } from './market-search.js?v=99631';
import {mountWorkshopContextCard} from './workshop-context-card.js?v=99333';
import {journalArchiveReplay} from './journal-archive-replay.js?v=99192';
import {withinRequestBudget} from './request-budget.js?v=99188';
import {measuredScenarioCopy} from './scenario-structures.js?v=99184';
import {retainAdaptiveChartPlan,retainStandardChartPlan,standardPendingChartPlan} from './chart-automatic-scenario.js?v=99342';
import {createScenarioSpider,scenarioSpiderLocation} from './scenario-spider.js?v=99371';
import {mountPriceAlertPanel} from './price-alert-panel.js?v=99661';
import {createChannelChartReader,paintChannelWatch} from './channel-watch-chart.js?v=99433';
import {mountChannelWatch,channelWatchView} from './channel-watch-view.js?v=99433';
import {mountScenarioTriggerMarker,mountScenarioTriggerStrip,scenarioTriggerDisplay,scenarioTriggerGuides,scenarioTriggerLabel} from './scenario-trigger-display.js?v=99432';
import {autoProfileForChart} from './auto-scan-clock.js?v=99430';
import {mountExperiencePanel} from './experience-design.js?v=99580';
import {runScreenshotMatch} from './screenshot-match-runner.js?v=99345';
import {beginJournalRestore,chooseRestoreScope,readRestorePreview,returnRestoreFocus} from './restore-scope.js?v=99323';
import {pairFetchPolicy} from './pair-refresh.js?v=99337';
import {readMotionPreference,saveMotionPreference,sceneMotionKey} from './motion-preference.js?v=99150';
import {makePortableResearch,readPortableResearch,maxPortableBytes} from './research-portable.js?v=99341';
import {normalizeReviewSettings,readReviewSettings,reviewCostFields,reviewSettingsKey} from './review-settings.js?v=99278';
import {supportsNativeAdaptive,nativeAdaptiveInterval,inspectLiveAdaptiveRegime} from './adaptive-regime-live.js?v=99584';
import {compareWorkshopReports,mountWorkshopPairControls,optionalWorkshopMode,renderWorkshopPair} from './workshop-comparison.js?v=99278';
import {runResearchReport} from './research-report-runner.js?v=99341';
import {inspectAdaptiveLiveSearch} from './adaptive-live-search.js?v=99584';
import {mountAdaptiveObserver,adaptiveObservation} from './adaptive-observer.js?v=99584';
import {readChartLevelMode,saveChartLevelMode,chartLevelDisplay,adaptiveDisplayMessage,chartAnalysisMarks} from './chart-level-display.js?v=99185';
import {renderAdaptationReview} from './adaptation-review.js?v=99186';
import {scenarioRegime} from './scenario-regime.js?v=99135';
import {rankContextualScenarios,scenarioOrderingCopy} from './scenario-ordering.js?v=99186';
import {chartDiscontinuities,drawSegmentedClose,candleIndexAt,candleZoomAnchor,anchoredChartOffset,panIntent,distinctTagY,keyboardCandleChoice,chartHistoryPrefix} from './chart-viewport.js?v=99225';
import { rememberPositionHistory,positionHistoryFor } from './position-history.js?v=99341';
import { mountMacroContext } from './macro-context.js?v=99148';
import { scenarioBranch,tradingWindowText } from './scenario-plan-view.js?v=99342';
import { chartEntryStatus, chartEntryLine, selectRecentChartPlan } from './chart-entry-status.js?v=99342';
import { recentScanConfirmation } from './trade-scan-confirmation.js?v=99408';
import { runPositionEvidence } from './position-evidence-runner.js?v=99341';
import { describeTradeFeedContext } from './trade-feed-context.js?v=99408';
import { mountPersonalWorkspace } from './personal-workspace.js?v=99584';
import { mountWorkspaceSafety } from './workspace-safety.js?v=86';
import { labelLocalBackup, mountLocalBackupShortcut } from './workspace-backup-ui.js?v=99255';
import { pinnedTradeView, freezeTradePlan, matchingTradePlan, mountTradeFollow } from './trade-follow.js?v=99342';
import { afterTerminalVisible, focusChartEntry, followWorkspaceRoute, terminalEntryRoute, tradeDeskHash } from './entry-route.js?v=99209';
import { mountTradeDesk, scanFailureReason, scanIssueMessage } from './trade-desk.js?v=99656';
import {fetchScanMarketCandles,requestBiquoteScanJson} from './scan-market-candles.js?v=99397';
import { mountStructureContext } from './structure-context-view.js?v=99723';
import { scenarioPreview } from './scenario-preview.js?v=99372';
import { mountGalaxyScene } from './galaxy-scene.js?v=99186';
import { installMissionShell } from './mission-shell.js?v=99580';
import { mountSpiderIndicatorView, scenarioIndicatorStatus } from './spider-indicator-view.js?v=75';
import { subscribeBiquoteQuotes } from './biquote-live-quotes.js?v=99434';
import { subscribeKrakenCandles } from './kraken-live-candles.js?v=99341';
import { createLiveMarketView, visibleLiveQuote, visibleLiveQuoteAge, visibleOpenCandle } from './live-market-view.js?v=99434';
import {confirmedEntryExpiresAt} from './confirmed-chart-levels.js?v=99341';
import {appendJournalDecisionSnapshot,describeChartDecision,mountChartDecision} from './chart-decision-summary.js?v=99343';
import { chartPriceOrigin, mountChartPriceOrigin } from './chart-price-origin.js?v=99173';
import { mountBrokerPriceCompare } from './broker-price-compare.js?v=99173';
import { compareFeedRevision, mergeFeedCandles, formatMarketPrice, quoteBasis, readSnapshotQuote, requestBiquoteJson, retryDelay } from './quote-integrity.js?v=99188';
import { simplifyWorkspaceNav, isWorkspaceLinkActivation } from './workspace-nav.js?v=99303';
import { mountWorkshopLab } from './workshop-lab.js?v=99590';
import { formatAdamReport } from '../lab/report-summary.js?v=99148';
import { collectBackupArchives, makeWorkspaceBackup, parseWorkspaceBackup, maxWorkspaceBackupBytes, planWorkspacePreferencesRestore } from './workspace-backup.js?v=99584';
import { imageIdentityEvidence, imageIdentityScope, readImageIdentity } from './image-identity.js?v=99148';
import { mountResearchCases } from './research-cases.js?v=99207';
import { minimumStabilityCases, periodStability, practiceChecks, practiceStart } from './research-practice.js?v=99172';
import { finishTerminalBoot, releaseLabel, terminalLanguage } from "./release.js?v=99792";
import { formatWorkshopEvidence, historicalComparisonBasis } from './workshop-evidence.js?v=72';
import { createBiquoteScanStatus, loadBiquoteMarketStatus, visibleBiquoteMarketStatus } from './biquote-market-status.js?v=99408';
import { describeMarketReadiness } from './market-readiness.js?v=99338';
import { createLocalWorkspaceStatus, describeLocalWorkspaceStatus } from './local-workspace-status.js?v=60';
import { loadWorkspace, saveWorkspace, mountWorkspaceShortcuts } from './workspace-shortcuts.js?v=99185';
import { measureImageStructure, scanScreenshot } from './screenshot-candles.js?v=99341';
import { keepPreviousReading, readChartAutomatically, screenshotTraceCounts, summarizeVisibleChart } from './auto-chart-reading.js?v=99351';
import { findObservedChartLines, projectObservedChartLines } from './observed-chart-lines.js?v=72';
import { checkScreenshotFile, checkScreenshotDimensions, moveImageCursor, screenshotAccept, screenshotDecodeFailure } from './screenshot-input.js?v=72';
import { readImageEvidence } from './screenshot-match.js?v=99345';
import { makeImageEvidenceReport } from './image-evidence-report.js?v=99354';
import { readTradingStyle } from './style-study.js?v=50';
import { compareRanges, fetchBars as fetchPublicBars, fetchOpenMarketCandle, followScenario, reviewHorizon, reviewScenarios, scenarioFor, screenshotScenarios, structureBreaks, reviewCosts, resolveReviewHorizon, reviewHorizons, scenarioRuleVersion, legacyScenarioRuleVersion } from './market.js?v=99341';
import { aggregateClosed } from './history.js?v=99341';
import {readAdamArchiveCsv,checkAdamArchivePlan} from './adam-archive-csv.js?v=99646';
import { parseCsvFile } from './csv-import.js?v=99646';
import { educationFor, nyWindow } from './education.js?v=99341';
import { copperReference, energySymbols, forexSymbols, marketSnapshots, metalSymbols, symbolCode } from './instruments.js?v=64';
import {ocrCancellation} from './ocr-cancellation.js?v=99174';
import { detectImageAxis, detectChartHeading, imageAxisTimeoutMs } from './image-axis.js?v=99590';
import {readMarketTask,historicEvidence,historicReport,historyIntent} from './adam-market-requests.js?v=99663';
import {readFive} from './adam-five.js?v=99762';
import {technicalReport,bandSeries} from './adam-technical.js?v=99663';
import {interpretDialogue,averageComparison,correctChartText} from './adam-dialogue.js?v=99762';
import {mountImageRoute} from './adam-image-route.js?v=99590';
import { alignedCandles, createPairCharts, pairCoverage, pairedPriceKey } from './pair-chart.js?v=99439';
import { loadArchive, mergeCandles, replaceArchiveIfUnchanged, listArchiveEntries, previewArchiveRestore, restoreArchiveEntries } from './archive-store.js?v=99584';
import { drawScanInspection, inspectionGuides, scanGaps } from './scan-inspection.js?v=50';
import { createScanReview, scanMatchLimitCopy } from './scan-review.js?v=99353';
import { brokerArchiveKey, isLiveInterval, normalizeBroker } from './broker-data.js?v=50';
import { localizeBrokerControls, mountBrokerControls } from './broker-controls.js?v=50';
import { makePaperDecision, matchesPaperAnchor, paperOutcome, paperReplayEvent, readPaperDecisions, storePaperDecision } from './paper-replay.js?v=99343';
import { equivalentJournalScenario, indexLinkedJournalRecords, journalInterval, linkedJournalRecords, makeJournalBackup,
  maxJournalBytes, maxJournalEntries, mergeJournalBackup, mergePaperBackup, parseJournalBackup, validateJournalEntry,
  validateJournalOutcome } from './journal-backup.js?v=99343';

import { ageState, alignClosedContext, contextIntervals, planArchiveImport, sameSeries } from './data-audit.js?v=99104';
import { mountDataAudit, updateImportAudit, updateMatchAudit, updateProvenance } from './data-audit-view.js?v=99297';

import { maxResearchCandles, minResearchStabilityCandles, researchSampleCeiling, researchSampleRange } from './research-review.js?v=99341';

const isChartMarketPeriod=interval=>isLiveInterval(interval)||isExtraChartPeriod(interval);
const fetchBars = (symbol, interval, signal) => isExtraChartPeriod(interval)?fetchExtraChartBars(symbol,interval,signal):isLiveInterval(interval) ?
  fetchPublicBars(symbol, interval, signal) : Promise.reject(new Error('archive-only'));

import { clampImageCursor, createScanViewport, defaultScanViewport, imagePosition, safeScenarioPlot, scanClipRect, scanModes,
  scanViewportBounds, scenarioLevelIsVisible, stepScanViewport } from './scan-viewport.js?v=99339';

const byId = (id) => document.getElementById(id);
mountBrokerControls(byId);
const importUI = mountDataAudit(byId, {
  accept: applyDataImport, cancel: cancelDataImport, export: exportPreImport,
  undo: undoDataImport, context: () => updateNavigation(importUI.details.open),
});
const pendingImports = { chart: null, archive: null };
let lastArchiveImport = null;
const contextSeries = new Map();
const chart = byId('chart');
const candleKeyboardGuide = document.createElement('p'), candleKeyboardStatus = document.createElement('p');
candleKeyboardGuide.id = 'candle-keyboard-guide';
candleKeyboardGuide.className = candleKeyboardStatus.className = 'visually-hidden';
candleKeyboardStatus.setAttribute('role','status');
chart.after(candleKeyboardGuide,candleKeyboardStatus);
const universeSky = byId('universe-stars');
const stage = byId('stage');
const chartPanel = byId('chart-panel');
const appearancePrefs=createAppearancePrefs((()=>{try{return localStorage;}catch{return null;}})());
let chartAppearance=appearancePrefs.read();
function applyAppearanceClasses(){
  chartPanel.classList.toggle('mw-appearance-no-ohlc',!chartAppearance.ohlc);
  chartPanel.classList.toggle('mw-appearance-no-change',!chartAppearance.candleChange);
  chartPanel.classList.toggle('mw-appearance-no-sma',!chartAppearance.smaLegend);
}
applyAppearanceClasses();
let capture = byId('capture');
const spider = byId('spider');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const markets = [
  { name: 'Crypto', tr: 'Kripto', position: [65, 28], symbols: [['BTC/USD', 'XBTUSD', 'KRAKEN:BTCUSD'], ['ETH/USD', 'ETHUSD', 'KRAKEN:ETHUSD'], ['SOL/USD', 'SOLUSD', 'KRAKEN:SOLUSD']] },
  { name: 'Forex', tr: 'Döviz', position: [84, 43], symbols: forexSymbols },
  { name: 'Metals', tr: 'Metaller', position: [74, 63], symbols: metalSymbols },
  { name: 'Indices', tr: 'Endeksler', position: [87, 73], symbols: [['S&P 500 CFD', '', 'SP:SPX', 'US500'], ['NASDAQ 100 CFD', '', 'NASDAQ:NDX', 'USTEC']] },
  { name: 'Stocks', tr: 'Hisseler', position: [57, 73], symbols: [['AAPL', '', 'NASDAQ:AAPL'], ['NVDA', '', 'NASDAQ:NVDA'], ['MSFT', '', 'NASDAQ:MSFT']] },
  { name: 'Energy', tr: 'Enerji', position: [54, 49], filter: 'energy', symbols: energySymbols },
];
const layerNames = { fib: ['Fibonacci', 'Fibonacci'], fvg: ['FVG', 'FVG'], ob: ['Order block', 'Emir bloğu'], structure: ['Structure', 'Yapı'], breaks: ['BOS / CHoCH', 'BOS / CHoCH'], liquidity: ['Liquidity', 'Likidite'], levels: ['Entry / SL / TP', 'Giriş / SL / TP'] };
const colors = { fib: '#b698eb', fvg: '#caa4ff', ob: '#ffb578', structure: '#e8dbf8', breaks: '#95d5ff', liquidity: '#f2ca8e', levels: '#77e5bf' };
layerNames.smt = ['SMT', 'SMT'];
colors.smt = '#f8a6d3';
layerNames.density = ['Price touches', 'Fiyat temasları'];
Object.assign(layerNames, {
  channelWatch: ['Channel transitions', 'Kanal geçişleri'],
  sma20:['SMA20 (closed candles)','SMA20 (kapanmış mumlar)'],
  sma50:['SMA50 (closed candles)','SMA50 (kapanmış mumlar)'],
  sweep: ['Sweeps', 'Likidite süpürmesi'], mss: ['MSS', 'Yapı değişimi (MSS)'],
  gapLife: ['FVG status', 'FVG durumu'], ote: ['OTE zone', 'OTE bölgesi'],
  sessions: ['Sessions (NY)', 'Seanslar (NY)'], gann: ['Gann fan', 'Gann fanı'], prior: ['Prior NY range', 'Önceki NY aralığı'],
});
Object.assign(colors, { sweep: '#ffd597', mss: '#8fccf8', gapLife: '#bcaffb', ote: '#f8b6d7', gann: '#81d6c9', prior: '#dfc49a' });
const lessonKeys = ['sweep', 'mss', 'gapLife', 'ote', 'smt', 'gann', 'sessions', 'prior'];
const lessons = {
  sweep: ['A wick pierces a confirmed high or low and the candle closes back inside. A continued close beyond the level is not a sweep here.', 'Fitil, teyitli tepeyi veya dibi aşar, mum tekrar içeride kapanır. Mum sınırın dışında kapanırsa ADAM bunu süpürme olarak işaretlemez.'],
  mss: ['After a sweep, a strong candle must break the opposite structure in the reaction direction. ADAM checks both the body and the close.', 'Süpürmeden sonra güçlü bir mum, tepki yönünde karşı yapıyı kırmalı. ADAM hem mum gövdesini hem kapanışı kontrol eder.'],
  gapLife: ['A gap between candle 1 and candle 3. ADAM marks its midpoint and tracks whether price touched, filled, or closed through the gap.', 'Birinci ve üçüncü mum arasındaki boşluk. ADAM orta çizgiyi gösterir ve fiyatın bölgeye değip değmediğini, doldurup doldurmadığını veya bölgenin ötesinde kapanıp kapanmadığını izler.'],
  ote: ['The 62–79% retracement zone of the last confirmed swing leg. It is a place to check other conditions.', 'Son teyitli salınımın %62–79 geri çekilme bölgesi. Diğer koşulları kontrol etmek için kullanılır.'],
  smt: ['Two aligned markets are compared at highs and lows. Divergence is supporting context; check direction and structure before using it.', 'Zamanı eşleşen iki piyasanın tepe ve dipleri karşılaştırılır. Ayrışma destekleyici bir bulgudur; önce yönü ve yapıyı kontrol et.'],
  gann: ['Price-per-candle rays from the latest confirmed swing. The 1×1 scale controls all rays and does not change with screen zoom.', 'Son teyitli salınımdan çıkan fiyat–zaman çizgileri. 1×1 ölçeği tüm ışınları belirler ve grafik yakınlaştırılınca değişmez.'],
  sessions: ['These study windows use New York local time: London 02–05 and New York 08–11. Shading supplies time context.', 'Bu çalışma pencereleri New York yerel saatini kullanır: Londra 02–05, New York 08–11. Gölge yalnızca zaman bağlamını gösterir.'],
  prior: ['High and low of the previous New York date. ADAM shows them when the loaded candles cover both sides of that date; missing provider bars can still affect the range.', 'Önceki New York gününün tepesi ve dibi. ADAM bunları veri o günün iki yanını da kapsıyorsa gösterir; kaynakta eksik mum varsa seviye etkilenebilir.'],
};
const gapNames = { fresh: ['Untouched', 'Dokunulmadı'], touched: ['Touched', 'Temas etti'], filled: ['Filled', 'Doldu'], invalidated: ['Closed through', 'Aşılarak kapandı'] };
const peers = [
  [1, 0, 0], [1, 0, 4, 6, 2, 2, 3], [1, 0], [1, 0], [1, 0, 0], [1, 0],
];
const annotations = { note: ['Note', 'Not', '#d8a8fe'], entry: ['Entry', 'Giriş', '#91d5ff'], stop: ['Stop loss', 'Zarar durdur', '#ff829f'], target: ['Take profit', 'Hedef', '#81e0bc'] };
const chartPresets = {
  basic: ['levels'],
  structure: ['structure', 'breaks', 'liquidity', 'prior'],
  ict: ['sweep', 'mss', 'gapLife', 'ote', 'smt'],
  gann: ['gann', 'fib', 'structure'],
};
const enabled = new Set(chartPresets.basic);
let activePreset = 'basic';
const majorCurrencies = new Set(['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD']);
const instruments = markets.flatMap((market, group) => market.symbols.map((instrument, symbol) => {
  const [name, , , , aliases = []] = instrument;
  const currencies = name.split('/');
  const filter = market.filter || (group === 2 ? 'metals' : group !== 1 ? '' : currencies.includes('TRY') ? 'try' :
    currencies.every((currency) => majorCurrencies.has(currency)) ? (currencies.includes('USD') ? 'major' : 'cross') : 'other');
  return { name, group, symbol, aliases, filter, category: [market.name, market.tr], code: symbolCode(instrument) };
}));
const instrumentsByName = new Map(instruments.map((instrument) => [instrument.name, instrument]));
const knownWorkspaceSymbol = name => instrumentsByName.has(name);
let lastWorkspace = null;
try { lastWorkspace = loadWorkspace(localStorage, knownWorkspaceSymbol); } catch {}
let updateWorkspaceShortcuts = () => {};
let localizeWorkshopLab = () => {};
let localizeWorkspaceNav = () => {};

function rememberWorkspace(symbol, interval, broker = '') {
  const entry = { symbol, interval: String(interval), broker };
  try {
    if (saveWorkspace(localStorage, entry, knownWorkspaceSymbol)) lastWorkspace = loadWorkspace(localStorage, knownWorkspaceSymbol);
  } catch {}
  updateWorkspaceShortcuts(phrase, lastWorkspace);
}

function restoreWorkspace() {
  if (!lastWorkspace) return;
  cancelWorkspaceResume();
  updateWorkspaceShortcuts.setStatus?.('');
  const { symbol, interval, broker } = lastWorkspace;
  const instrument = instrumentsByName.get(symbol);
  if (!instrument) return;
  const applyControls = () => {
    byId('lens').value = interval;
    const brokerField = byId('broker-archive-name');
    if (brokerField) brokerField.value = broker;
  };
  if (broker) {
    const key = brokerArchiveKey(symbol, interval, broker);
    const selected=request, controller=workspaceResumeCheck=new AbortController();
    const current=()=>workspaceResumeCheck===controller&&!controller.signal.aborted&&request===selected;
    updateWorkspaceShortcuts.setStatus?.(phrase('Opening the saved local archive…', 'Kayıtlı yerel arşiv açılıyor…'));
    const show = series => {
      if(!current())return;
      workspaceResumeCheck=null;
      applyControls();
      groupIndex = instrument.group;
      symbolIndex = instrument.symbol;
      if (series?.length) {
        byId('symbol-title').textContent = symbol;
        showBrokerChart(series, broker, interval);
        updateWorkspaceShortcuts.setStatus?.('');
      } else {
        updateWorkspaceShortcuts.setStatus?.(phrase(
          'The saved archive is no longer available. The chart below does not use that broker archive.',
          'Kayıtlı arşiv artık bulunamıyor. Aşağıdaki grafik o aracı kurumun arşivini kullanmıyor.'));
        loadMarket({ remember: false });
      }
      refreshLabels();
    };
    const stored = archives.get(key)?.series;
    if(stored)show(stored);
    else void withinRequestBudget([controller.signal],12000,()=>loadArchive(key)).then(show,()=>{
      if(!current())return;
      workspaceResumeCheck=null;
      updateWorkspaceShortcuts.setStatus?.(phrase(
        'The local archive could not be checked. The current chart is unchanged. Select Resume again to retry.',
        'Yerel arşiv kontrol edilemedi. Açık grafik değişmedi. Tekrar denemek için Devam et’i seç.'));
    });
  } else { applyControls(); selectInstrument(instrument); }
  byId('terminal').scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
}
let workspaceResumeCheck=null;
function cancelWorkspaceResume(){
  if(!workspaceResumeCheck)return;
  workspaceResumeCheck.abort();workspaceResumeCheck=null;
  updateWorkspaceShortcuts.setStatus?.('');
}
let marketFilter = 'major';
let snapshotKind = '';
let snapshot = null, snapshotPhase = 'idle';
let snapshotRequest = 0, snapshotController = null;
let chartQuestion = null;
let adamContextStore;
try { adamContextStore=localStorage; } catch {}
const adamContext=createAdamLocalContext(adamContextStore);
let chartReadingDock,focusWorkspace;
const watchKey = 'adam-milky-way-watchlist-v1';
let watchlist = ['XAU/USD', 'EUR/USD', 'BTC/USD'];
let favoriteWatchKey='',favoriteQuoteExpiry=null;
try {
  const saved = JSON.parse(localStorage.getItem(watchKey) || 'null');
  if (Array.isArray(saved)) watchlist = saved.filter((name) => instruments.some((instrument) => instrument.name === name));
} catch {}
let language = 0;
let savedLanguage;
try { savedLanguage = localStorage.getItem('adam-language'); } catch {}
language = terminalLanguage(savedLanguage, navigator.language) === 'tr' ? 1 : 0;
let spotlight = '';
let groupIndex = 0;
let symbolIndex = 0;
let bars = [];
let comparisonBars = [];
let comparisonState = '';
let comparisonScope='',comparisonSource='',comparisonRequest=0,comparisonLastStarted=0,comparisonController=null;
let pairCharts = null;
let pairWorkspace;
let pairLoading = false;
let pairError = false;
let pairDataKey = '';
let pairChoice = '';
let customPair = null;
let marketRevision=0;
let loadedInterval = '';
let replayEnd = null;
let chartOffset = 0;
let chartDrag = null;
let chartType = 'candles';
let chartTabs=null, chartTabSearch=null;
let focusArea = null;
let focusCorner = null;
let focusCursor = null;
let priceAnchors = [];
let automaticAxis = null;
let axisReason = null;
let axisState = '';
let imageAxisRequest = null;
let screenshotMarket = null;
let imageMatch = null;
let imageMatchRequest = null;
let spiderTravel = 0;
let previousSpiderPosition = null;
let source = '';
let updateChartPriceOrigin;
let marketFetchedAt = null;
let updateBrokerPriceCompare = () => {};
let chartBroker = '';
let request = 0;
let marketRequest = new AbortController();
let chartUpload = 0;
let screenshotUpload = 0;
let screenshotRequest = null;
let imageUrl = '';
let uploadMessage = null;
let uploadState = '';
let candleRequest = null;
let scanPending = false;
let scanError = false;
let scanRecovery = null;
let appliedImagePalette = null;
let keyboardImagePoint = null;
let updateScreenshotReview = () => {};
let csvMessage = null;
let replayTimer = null;
let imageMarks = [];
let imageEvidence = [];
let imageStructure = null;
let observedImageLines = [];
let imageLinesVisible = true;
let styleRange = null;
let showStyleRange = false;
let imageCandles = [];
let evidenceVisible = true;
let inspectingImage = true;
let imageDisplayMode = 'detected';
let screenshotViewport = { ...defaultScanViewport };
let updateScanViewport = () => {};
let viewportDrag = null;
let suppressImageClickUntil = 0;
let imageGaps = [];
let scanPhase = 'ready';
let scanFraction = 1;
let evidenceFraction = 1;
let manualLines = [];
const marketDrawings=createMarketDrawingState();
let drawingTools,indicatorToolbar,plotDetails,chartOrbit;
let view = 'bars';
let state = 'loading';
let feedWarning = false;
let feedIssue = null;
let touchPriceAxis=null;
let hovered = null, chartFrame=null, pendingHoverDraw=0, keyboardCandle=null;
let animation = 0;
let progress = 1;
let events = [];
let imageScenarios = null;
let imageSide = 'wait';
const imageLevelNames = [['Trigger', 'Tetik'], ['Invalidation', 'Geçersizlik'], ['Target 1', 'Hedef 1'], ['Target 2', 'Hedef 2']];
const journalKey = 'adam-milky-way-journal-v1';
let journal = [];
let restoredJournalOutcomes = Object.create(null);
let backedUpPaperDecisions = [];
let journalPaperOutcomes = Object.create(null);
let journalControls = null;
let journalBackupStatus = null;
let activeTrackId = '';
let tracked = null;
let autoFollow = true;
let liveMarketView = null;
let liveState = {kind:'idle'};
let liveBoundaryProbe = null;
let refreshBusy = false;
let refreshDue = 0;
let refreshConnectionRequest=null;
let refreshFailures = 0;
try { autoFollow = localStorage.getItem('adam-follow-candles') !== 'off'; } catch {}
const archives = new Map();
const archiveReads = new Map();
const archiveLookups = new Map();
let updateArchiveStatus=()=>{};
let journalReadStatus='ready';
let journalStorageBaseline;
let archiveRead = 0;
let historyResult = null;
let historySearch = null, historySearchTimer = null;
let historyMatch = null;
let historyMessage = null;
try {
  const raw = localStorage.getItem(journalKey);
  const stored = JSON.parse(raw || '[]');
  if(!Array.isArray(stored)&&!([2,3].includes(stored?.version)&&Array.isArray(stored.entries)))throw new Error('journal-format');
  journalStorageBaseline=raw;
  if (Array.isArray(stored)) journal = stored.filter((entry) => typeof entry?.symbol === 'string' && Number.isFinite(entry.time));
  else {
    if ([2, 3].includes(stored?.version) && Array.isArray(stored.entries)) {
      journal = stored.entries.filter((entry) => typeof entry?.symbol === 'string' && Number.isFinite(entry.time));
      if (stored.results && typeof stored.results === 'object') {
        restoredJournalOutcomes = Object.assign(Object.create(null), stored.results);
      }
      if (stored.version === 3 && Array.isArray(stored.paper)) backedUpPaperDecisions = stored.paper;
      if (stored.version === 3 && stored.paperResults && typeof stored.paperResults === 'object') {
        journalPaperOutcomes = Object.assign(Object.create(null), stored.paperResults);
      }
    }
  }
} catch { journalReadStatus='unavailable'; }
const phrase = (english, turkish) => language ? turkish : english;
const chartDisplayKey = 'adam-chart-display-v1';
const minChartHeight = 280;
const maxChartHeight = 1400;
let chartHeight = null;
let wideChart = false;
let resizeDrag = null;
try {
  const saved = JSON.parse(localStorage.getItem(chartDisplayKey) || '{}');
  if (Number.isFinite(saved.height)) chartHeight = Math.max(minChartHeight, Math.min(maxChartHeight, saved.height));
  wideChart = saved.wide === true;
} catch {}

function persistChartDisplay() {
  try { localStorage.setItem(chartDisplayKey, JSON.stringify({ height: chartHeight, wide: wideChart })); } catch {}
}

const compactChartViewport = matchMedia('(max-height: 550px)');

function renderChartDisplay() {
  const focused = document.fullscreenElement === chartPanel || chartPanel.classList.contains('chart-focus');
  const fitted=focused&&compactChartViewport.matches;
  const active = document.activeElement;
  chartPanel.classList.toggle('compact-chart-focus',fitted);
  chartPanel.classList.toggle('custom-height', chartHeight !== null);
  if (chartHeight !== null) chartPanel.style.setProperty('--chart-height', chartHeight + 'px');
  else chartPanel.style.removeProperty('--chart-height');
  byId('terminal-grid').classList.toggle('chart-wide', wideChart);
  byId('chart-wide').setAttribute('aria-pressed', String(wideChart));
  byId('chart-fullscreen').setAttribute('aria-pressed', String(focused));
  byId('chart-fullscreen').textContent = focused ? phrase('Exit full screen', 'Tam ekrandan çık') : phrase('Full screen', 'Tam ekran');
  const fitExit=byId('compact-chart-exit');
  const opener = byId('chart-fullscreen');
  if (fitExit && active === fitExit && !fitted) opener.focus({preventScroll:true});
  if(fitExit){
    fitExit.hidden=!fitted;
    fitExit.textContent=phrase('Exit full screen','Tam ekrandan çık');
  }
  if (fitted && fitExit && ['height-up','height-down','resize-chart'].includes(active?.id)) {
    fitExit.focus({preventScroll:true});
  }
  const height = Math.round(stage.getBoundingClientRect().height);
  byId('chart-size').textContent=height+' px'+(fitted?phrase(' · fit to screen',' · ekrana sığdırıldı'):'');
  byId('height-down').disabled=fitted||height<=minChartHeight;
  byId('height-up').disabled=fitted||height>=maxChartHeight;
  byId('height-reset').disabled = chartHeight === null && !wideChart;
  const grip = byId('resize-chart');
  grip.hidden=fitted;
  grip.setAttribute('aria-valuenow', String(Math.max(minChartHeight, Math.min(maxChartHeight, height))));
  grip.setAttribute('aria-valuetext', height + phrase(' pixels', ' piksel'));
}

function setChartHeight(height, persist = true) {
  chartPanel.classList.add('mw-sized');
  chartHeight = Math.max(minChartHeight, Math.min(maxChartHeight, Math.round(height)));
  if (persist) persistChartDisplay();
  renderChartDisplay();
}

function closeChartFocus() {
  chartPanel.classList.remove('chart-focus');
  chartPanel.removeAttribute('role');
  chartPanel.removeAttribute('aria-modal');
  chartPanel.removeAttribute('aria-label');
  document.body.classList.remove('chart-focus-open');
  renderChartDisplay();
}

byId('chart-wide').addEventListener('click', () => {
  wideChart = !wideChart;
  persistChartDisplay();
  renderChartDisplay();
});
byId('height-down').addEventListener('click', () => setChartHeight(stage.offsetHeight - 100));
byId('height-up').addEventListener('click', () => setChartHeight(stage.offsetHeight + 100));
byId('height-reset').addEventListener('click', () => {
  chartPanel.classList.remove('mw-sized');
  chartHeight = null;
  wideChart = false;
  persistChartDisplay();
  renderChartDisplay();
});

const compactChartExit=document.createElement('button');
compactChartExit.id='compact-chart-exit';
compactChartExit.type='button';
compactChartExit.hidden=true;
chartPanel.prepend(compactChartExit);
compactChartExit.addEventListener('click',async()=>{
  if(document.fullscreenElement===chartPanel){
    try{await document.exitFullscreen();}catch{return;}
  }else if(chartPanel.classList.contains('chart-focus'))closeChartFocus();
  else return;
  const opener=byId('chart-fullscreen');
  const target=opener?.getClientRects().length?opener:chart;
  target.focus({preventScroll:true});
  renderChartDisplay();
});

const chartGrip = byId('resize-chart');
chartGrip.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  resizeDrag = { pointer: event.pointerId, startY: event.clientY, height: stage.offsetHeight };
  chartGrip.setPointerCapture(event.pointerId);
});
chartGrip.addEventListener('pointermove', (event) => {
  if (resizeDrag?.pointer === event.pointerId) setChartHeight(resizeDrag.height + event.clientY - resizeDrag.startY, false);
});
chartGrip.addEventListener('lostpointercapture', () => {
  if (!resizeDrag) return;
  resizeDrag = null;
  persistChartDisplay();
});
chartGrip.addEventListener('keydown', (event) => {
  const sizes = { ArrowUp: stage.offsetHeight - 50, ArrowDown: stage.offsetHeight + 50, Home: minChartHeight, End: maxChartHeight };
  if (!(event.key in sizes)) return;
  event.preventDefault();
  setChartHeight(sizes[event.key]);
});

byId('chart-fullscreen').addEventListener('click', async () => {
  if (document.fullscreenElement === chartPanel) await document.exitFullscreen();
  else if (chartPanel.classList.contains('chart-focus')) closeChartFocus();
  else {
    try {
      if (!chartPanel.requestFullscreen) throw new Error('Unavailable');
      await chartPanel.requestFullscreen();
    } catch {
      chartPanel.classList.add('chart-focus');
      chartPanel.setAttribute('role', 'dialog');
      chartPanel.setAttribute('aria-modal', 'true');
      chartPanel.setAttribute('aria-label', phrase('Full screen chart', 'Tam ekran grafik'));
      document.body.classList.add('chart-focus-open');
    }
  }
  renderChartDisplay();
});
document.addEventListener('fullscreenchange', renderChartDisplay);
document.addEventListener('keydown',(event)=>{
  if(event.defaultPrevented||!chartPanel.classList.contains('chart-focus')||document.querySelector('dialog[open]'))return;
  if(event.key==='Escape'){
    event.preventDefault();
    closeChartFocus();
    byId('chart-fullscreen').focus();
  }else if(event.key==='Tab'){
    const candidates='a[href],button,select,input,textarea,summary,[tabindex],[contenteditable="true"]';
    const controls=[...chartPanel.querySelectorAll(candidates)]
      .filter(control=>{
        const disclosure=control.closest('details:not([open])');
        const summary=disclosure?.querySelector(':scope > summary');
        const nativeSummary=control.tagName==='SUMMARY'&&!control.hasAttribute('tabindex')&&
          control.parentElement?.querySelector(':scope > summary')===control;
        return (control.tabIndex>=0||nativeSummary)&&!control.matches(':disabled')&&
          !control.closest('[inert],[hidden]')&&(!disclosure||summary?.contains(control))&&
          control.getClientRects().length&&getComputedStyle(control).visibility==='visible';
      })
      .sort((a,b)=>(a.tabIndex>0?a.tabIndex:Infinity)-(b.tabIndex>0?b.tabIndex:Infinity));
    const active=document.activeElement;
    const first=controls[0],last=controls.at(-1);
    if(!first||!controls.includes(active)||(event.shiftKey?active===first:active===last)){
      event.preventDefault();
      (event.shiftKey?last:first)?.focus();
    }
  }
});
new ResizeObserver(renderChartDisplay).observe(stage);
if (compactChartViewport.addEventListener) compactChartViewport.addEventListener('change', renderChartDisplay);
else compactChartViewport.addListener?.(renderChartDisplay);
const currentSymbol = () => markets[groupIndex].symbols[symbolIndex];
function peerSymbol() {
  const symbols = markets[groupIndex].symbols;
  const peerIndex = peers[groupIndex][symbolIndex];
  if (peerIndex !== undefined) return symbols[peerIndex];
  const [base, quote] = currentSymbol()[0].split('/');
  const candidates = symbols.filter((symbol) => symbol !== currentSymbol());
  return candidates.find(([name]) => name.endsWith('/' + quote)) ||
    candidates.find(([name]) => name.startsWith(base + '/')) || candidates[0];
}
const format = (value) => Number(value).toLocaleString(language ? 'tr-TR' : 'en-US', { maximumFractionDigits: Math.abs(value) < 10 ? 6 : 2 });
function priceText(value, symbol = currentSymbol()[0], scale = value) {
  return formatMarketPrice(value,symbol,scale,language ? 'tr-TR' : 'en-US');
}

const timeLabel = (seconds) => new Date(seconds * 1000).toLocaleString(language ? 'tr-TR' : 'en-GB', { timeZone: 'UTC' }) + ' UTC';
const axisTime = ['en-GB', 'tr-TR'].map((locale) => new Intl.DateTimeFormat(locale, {
  timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}));
const revealed = () => replayEnd === null ? bars : bars.slice(0, replayEnd);
let manualChartWindow=null,manualPriceRange=null,chartGestureMarket='',chartRightSlots=0;
const chartWindow = () => manualChartWindow??Number(byId('zoom').value);
const maximumOffset = () => Math.max(0, (replayEnd ?? bars.length) - chartWindow());
const setupMode = () => byId('setup-model').value;
const setupLabels = {
  breakout: ['Trend breakout', 'Trend kırılımı'], pullback: ['Pullback', 'Geri çekilme'],
  'range-up': ['Range breakout up', 'Bant üstü kırılım'], 'range-down': ['Range breakout down', 'Bant altı kırılım'],
};
const setupName = (mode) => (Object.hasOwn(setupLabels, mode) ? setupLabels[mode] : setupLabels.breakout)[language];
const higherIntervals = { 5: 60, 60: 240, 240: 1440 };
const archiveBroker = () => byId('broker-archive-name')?.value.trim() || '';
const archiveKey = () => brokerArchiveKey(currentSymbol()[0], byId('lens').value, archiveBroker());
const timeSource = (value) => value ? value + ' · CSV' : phrase('Local CSV', 'Yerel CSV');
function brokerFields(role) {
  return [byId('broker-' + role + '-name').value.trim(), byId('broker-' + role + '-offset').value.trim()];
}
const brokerImportIssue = (error) => ({
  'csv-identity':['The CSV symbol, source or UTC timeframe does not match the selected archive.',
    'CSV’deki sembol, kaynak, zaman dilimi veya UTC ayarı seçili arşivle uyuşmuyor.'],
  encoding: ['Use UTF-8 or UTF-16 with a byte-order mark.', 'UTF-8 ya da BOM işaretli UTF-16 biçiminde dışa aktar.'],
  'interval-grid': ['Candle opens are not aligned to the selected timeframe. No data was changed.', 'Mum açılış saatleri seçilen zaman dilimine uymuyor. Veri değiştirilmedi.'],
  quotes: ['Check the quotes around values on CSV row ', 'CSV satırındaki tırnakları kontrol et: '],
  timedout: ['This CSV took too long to read. Try a shorter export.', 'CSV çok uzun sürdü. Daha kısa bir dosya dene.'],
  broker: ['Enter the MT5 broker or server as shown in the export source.', 'MT5 aracı kurumunu veya sunucusunu, verinin geldiği adla yaz.'],
  timezone: ['Enter the broker UTC offset for the exported period, for example +03:00.', 'Dışa aktarılan dönem için aracı kurumun UTC farkını yaz: örneğin +03:00.'],
  duplicate: ['Conflicting OHLC values share a timestamp; check row ', 'Aynı saatte çelişkili OHLC değerleri var; satırı kontrol et: '],
  row: ['Invalid timestamp or OHLC row: ', 'Geçersiz tarih/saat veya OHLC satırı: '],
})[error.message]?.map(text => text + (error.row ?? ''));
const historyMinimumBars = 24;
const historyHasCutoff = () => replayEnd !== null || chartOffset > 0;
const historyReferenceBars = () => {
  if (historyHasCutoff()) return bars.slice(0, Math.max(0, visibleCandleEnd()));
  const visible = revealed();
  return visible.length >= historyMinimumBars ? visible : archives.get(archiveKey())?.series.slice(-historyMinimumBars) || visible;
};
const historyReference = (reference = historyReferenceBars()) =>
  JSON.stringify([archiveKey(), source, chartBroker, historyHasCutoff(), reference.at(-1)?.[0]]);
function historySearchSeries(reference) {
  const archive = archives.get(archiveKey());
  if (historyHasCutoff()) {
    // In a historical view, neither a later candle nor a different source can fill the selected cut.
    const broker = normalizeBroker(chartBroker);
    if (source !== 'CSV' || !broker || normalizeBroker(archiveBroker()) !== broker || !archive) return reference;
    const cutoff = reference.at(-1)?.[0];
    const matching = archive.series.filter(bar => bar[0] <= cutoff);
    return matching.length ? mergeCandles(matching, reference) : reference;
  }
  return archive ? (archiveBroker() || source === 'CSV' ? archive.series : mergeCandles(archive.series, reference)) : reference;
}

let journeyFrame = 0;
function updateJourney() {
  journeyFrame = 0;
  const root = document.documentElement;
  const length = Math.max(1, root.scrollHeight - innerHeight);
  root.style.setProperty('--journey', String(Math.min(1, Math.max(0, scrollY / length))));
}
function requestJourney() {
  if (!journeyFrame) journeyFrame = requestAnimationFrame(updateJourney);
}
addEventListener('scroll', requestJourney, { passive: true });
addEventListener('resize', requestJourney);
new ResizeObserver(requestJourney).observe(document.body);
requestJourney();

function log(english, turkish) {
  events = [[english, turkish], ...events].slice(0, 4);
  renderEvents();
}

function renderEvents() {
  byId('events').replaceChildren(...events.map((entry) => Object.assign(document.createElement('li'), { textContent: entry[language] })));
}

function showPhase(phase, fraction) {
  const phases = {
    intake: ['Bringing the chart into orbit', 'Grafik yörüngeye alınıyor'],
    hunt: ['Checking visible candle traces', 'Görünen mum izleri taranıyor'],
    weave: ['Drawing structure levels', 'Yapı seviyeleri çiziliyor'],
    ready: ['Candle scan complete', 'Mum taraması tamamlandı'],
    unclear: ['Scan complete · unclear pattern', 'Tarama tamamlandı · desen belirsiz'],
  };
  scanPhase = phase;
  chartPanel.dataset.scanPhase = phase;
  scanFraction = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
  const label = phases[phase][language];
  if (byId('scan-phase').textContent !== label) byId('scan-phase').textContent = label;
  byId('scan-progress').value = Math.round(scanFraction * 100);
  byId('scan-orbit').hidden = !(view === 'image' && phase === 'ready');
}

function moveSpider(horizontal, vertical, heading = 0) {
  if (previousSpiderPosition) {
    spiderTravel += Math.min(20, Math.hypot(horizontal - previousSpiderPosition[0], vertical - previousSpiderPosition[1]));
  }
  previousSpiderPosition = [horizontal, vertical];
  const step = Math.sin(spiderTravel / 5);
  spider.style.setProperty('--leg-step', (step * 13) + 'deg');
  spider.style.setProperty('--leg-lift', (step * 1.6) + 'px');
  spider.style.transform = 'translate(' + horizontal + 'px,' + vertical + 'px)';
  spider.style.setProperty('--heading', heading + 'deg');
}

function surface(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

const galaxy = universeSky ? mountGalaxyScene(universeSky) : null;
let motionPaused = false;
try{motionPaused=readMotionPreference(localStorage);}catch{}
const motionAllowed = () => !motionPaused && !reduced.matches;
function renderSceneMotion() {
  const button = byId('scene-motion');
  if(button&&reduced.matches&&document.activeElement===button){
    const summary=button.closest('details')?.querySelector(':scope > summary');
    const target=summary??byId('atlas');
    if(target&&!summary&&!target.hasAttribute('tabindex'))target.tabIndex=-1;
    target?.focus({preventScroll:true});
  }
  if(button){
    button.hidden = reduced.matches;
    button.textContent = motionPaused ? phrase('Resume motion', 'Hareketi başlat') : phrase('Pause motion', 'Hareketi duraklat');
    button.setAttribute('aria-pressed', String(motionPaused));
  }
  document.documentElement.classList.toggle('motion-paused', !motionAllowed());
  if (motionAllowed()) galaxy?.resume(); else galaxy?.pause();
}
reduced.addEventListener('change', () => {
  renderSceneMotion();
  if (reduced.matches && view === 'image') trace();
  if(view==='bars')draw();
});
function updateMotionPreference(next) {
  if (motionPaused === next) return;
  motionPaused = next;
  renderSceneMotion();
  if (motionPaused && view === 'image') trace();
  if(view==='bars')draw();
}
byId('scene-motion')?.addEventListener('click', () => {
  const next = !motionPaused;
  try{saveMotionPreference(localStorage,next);}catch{}
  updateMotionPreference(next);
});
globalThis.addEventListener('storage',event=>{
  if(event.key!==sceneMotionKey&&event.key!==null)return;
  let next;
  try{
    const storage=localStorage;
    if(event.storageArea!==storage)return;
    // Read the current value, not a possibly overtaken storage event.
    next=storage.getItem(sceneMotionKey)==='1';
  }catch{return;}
  updateMotionPreference(next);
});

function analyze(data) {
  const scenario = scenarioFor(data, setupMode(),{cadence:Number(loadedInterval)*60});
  if (!scenario) return null;
  const { recent, high, low, atr, direction, entry, stop, target, setup } = scenario;
  const offset = data.length - recent.length;
  const marks = [
    ['liquidity', high, 'Price range high', offset], ['liquidity', low, 'Price range low', offset],
    ['structure', (high + low) / 2, 'Price range midpoint', offset],
  ];
  for (const ratio of [.382, .5, .618]) marks.push(['fib', high - (high - low) * ratio, 'Fib ' + ratio]);
  for (let index = recent.length - 1; index >= 2; index--) {
    const first = recent[index - 2];
    const third = recent[index];
    const gap = third[3] > first[2] ? [third[3], first[2]] : first[3] > third[2] ? [first[3], third[2]] : null;
    const later = recent.slice(index + 1);
    const unfilled = gap && !later.some((bar) => third[3] > first[2] ? bar[3] <= gap[1] : bar[2] >= gap[0]);
    if (unfilled && gap[0] - gap[1] > atr * .15) {
      marks.push(['fvg', gap[0], 'FVG', offset + index - 2, gap[1]]);
      break;
    }
  }
  const impulse = recent.findLastIndex((bar, index) => index > 0 && direction * (bar[4] - bar[1]) > atr * 1.2 && direction * (recent[index - 1][4] - recent[index - 1][1]) < 0);
  if (impulse > 0) {
    const base = recent[impulse - 1];
    marks.push(['ob', base[2], 'OB candidate', offset + impulse - 1, base[3]]);
  }
  if (setup) marks.push(['levels', entry, phrase('Watch trigger','İzleme tetiği')]);
  const breaks = structureBreaks(data.slice(-120));
  const breakOffset = Math.max(0, data.length - 120);
  breaks.slice(-4).forEach(({ kind, price, index, end, side }) => {
    marks.push(['breaks', price, kind + (side > 0 ? ' ↑' : ' ↓'), index + breakOffset, undefined, end + breakOffset]);
  });
  const lastBreak = breaks.at(-1);
  const higherInterval = higherIntervals[loadedInterval];
  const higher = source !== 'CSV' && higherInterval ? scenarioFor(aggregateClosed(data, Number(loadedInterval), higherInterval),'breakout',{cadence:higherInterval*60}) : null;
  const comparison = comparisonBars.length ? compareRanges(data, comparisonBars) : null;
  if (comparison?.high) marks.push(['smt', comparison.highBar[2], 'SMT ↑', data.indexOf(comparison.highBar)]);
  if (comparison?.low) marks.push(['smt', comparison.lowBar[3], 'SMT ↓', data.indexOf(comparison.lowBar)]);
  const lab = educationFor(data);
  if (lab?.sweep) {
    const { index, origin, level, side } = lab.sweep;
    marks.push(['sweep', level, side > 0 ? phrase('Low swept', 'Dip süpürüldü') : phrase('High swept', 'Tepe süpürüldü'), origin + lab.offset, undefined, index + lab.offset]);
  }
  if (lab?.shift) {
    const { index, end, price, side } = lab.shift;
    marks.push(['mss', price, 'MSS ' + (side > 0 ? '↑' : '↓'), index + lab.offset, undefined, end + lab.offset]);
  }
  const gap = lab?.gap || lab?.lastGap;
  if (gap) {
    const status = gapNames[gap.state][language];
    const end = gap.end + lab.offset;
    const start = gap.index + lab.offset;
    marks.push(['gapLife', gap.high, 'FVG · ' + status, start, gap.low, end]);
    marks.push(['gapLife', gap.middle, phrase('FVG midpoint', 'FVG orta çizgisi'), start, undefined, end]);
  }
  if (lab?.ote) {
    const [near, middle, far] = lab.ote.values;
    marks.push(['ote', Math.max(near, far), phrase('OTE retracement', 'OTE geri çekilmesi'), lab.ote.start, Math.min(near, far)]);
    marks.push(['ote', middle, 'OTE 70.5%', lab.ote.start]);
  }
  if (lab?.day) {
    const { first, high: dayHigh, low: dayLow } = lab.day;
    const start = Math.max(0, data.length - 720) + first;
    marks.push(['prior', dayHigh, phrase('Prior day high', 'Önceki gün tepesi'), start],
      ['prior', dayLow, phrase('Prior day low', 'Önceki gün dibi'), start]);
  }
  return { ...scenario, marks, count: recent.length, lastBreak, comparison, higher, higherInterval, lab };
}

function chartLabel(label) {
  const translated = {
    'Price range high': 'Fiyat bandı üst sınırı', 'Price range low': 'Fiyat bandı alt sınırı',
    'Price range midpoint': 'Fiyat bandı ortası',
    'OB candidate': 'Olası emir bloğu', ENTRY: 'GİRİŞ', SL: 'STOP', TP: 'HEDEF',
  };
  return language ? translated[label] || label : label;
}

function renderLab(info) {
  const data = info?.lab;
  const toolSlot = byId('lab-tools');
  const showConcept = (key) => {
    if (spotlight === key) spotlight = '';
    else {
      spotlight = key;
      enabled.add(key);
    }
    chartOffset = 0;
    hovered = null;
    resetTrace();
    render();
    if (view === 'bars' && spotlight) {
      closeChartDrawer();
      stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
      trace();
    }
  };
  if (!toolSlot.childElementCount) {
    lessonKeys.forEach((key) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lesson = key;
      button.addEventListener('click', () => showConcept(key));
      toolSlot.append(button);
    });
  }
  toolSlot.querySelectorAll('button').forEach((button) => {
    button.textContent = layerNames[button.dataset.lesson][language];
    button.setAttribute('aria-pressed', String(spotlight === button.dataset.lesson));
  });
  document.querySelectorAll('#layers button').forEach((button) => button.setAttribute('aria-pressed', String(enabled.has(button.dataset.layer))));
  byId('chart-presets').querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(!spotlight && button.dataset.preset === activePreset)));
  const count = spotlight ? 1 : enabled.size+(adamAverage&&adamAverage.key===adamAverageKey()?1:0);
  byId('chart-layer-count').textContent = view === 'bars' ? count + phrase(count === 1 ? ' active layer' : ' active layers', ' aktif katman') : '';
  const stamp = (index) => timeLabel(revealed()[data.offset + index][0]);
  const checklist = [
    [data?.sweep, phrase('Swing swept', 'Teyitli seviye süpürüldü'), data?.sweep && stamp(data.sweep.index)],
    [data?.shift, phrase('Displacement confirmed the opposite break', 'Güçlü mum karşı yapıyı kırdı'), data?.shift && stamp(data.shift.end)],
    [data?.gap, phrase('Matching three-candle gap', 'Yapıyla uyumlu üç mum boşluğu'), data?.gap && gapNames[data.gap.state][language]],
    [info?.comparison?.high || info?.comparison?.low, phrase('SMT divergence', 'SMT ayrışması'), info?.comparison && peerSymbol()[0]],
  ];
  byId('lab-steps').replaceChildren(...checklist.map(([ready, label, detail]) => {
    const item = document.createElement('li');
    item.dataset.ready = String(Boolean(ready));
    item.textContent = (ready ? '✓ ' : '○ ') + label + ' · ' + (ready ? detail : phrase('not confirmed', 'teyit yok'));
    return item;
  }));
  const session = data?.session === 'london' ? phrase('London study window', 'Londra çalışma penceresi') :
    data?.session === 'newYork' ? phrase('New York study window', 'New York çalışma penceresi') :
      data ? phrase('Outside the study windows', 'Çalışma pencereleri dışında') : phrase('Load at least 15 candles.', 'En az 15 mum yükle.');
  byId('lab-context').textContent = session + (data?.anchor ? ' · ' + phrase('Gann anchor ', 'Gann başlangıcı ') + format(data.anchor.price) : '');
  byId('chart-explainer').hidden = view !== 'bars' || !spotlight;
  if (spotlight) {
    byId('chart-guide-title').textContent = layerNames[spotlight][language];
    const hasMark = info?.marks.some(([kind]) => kind === spotlight);
    const none = !hasMark && spotlight !== 'sessions' && (spotlight !== 'gann' || !data?.anchor);
    byId('chart-guide-detail').textContent = lessons[spotlight][language] + (none ? ' ' + phrase('No matching mark in this view.', 'Bu görünümde eşleşen işaret yok.') : '');
  }
}

function scenarioReason(info) {
  if (!info || info.levelStatus==='short') return phrase('The model needs 24 closed candles.', 'Senaryo için 24 kapanmış mum gerekiyor.');
  if(info.setup&&info.pattern)return measuredScenarioCopy(info.pattern,phrase)+' · '+(info.mode==='pullback'?
    phrase('First wait for a retest, then for a strong close.','Önce seviyeye dönüş, sonra güçlü mum kapanışı gerekiyor.'):
    phrase('Wait for a clear close through the trigger.','Tetiği belirgin biçimde aşan mum kapanışı gerekiyor.'));
  if(info.levelStatus==='structural-tie')return phrase('Opposite structures both qualify. No direction chosen.','İki zıt yapı benzer güçte. Yön seçilmedi.');
  if(info.levelStatus==='gap')return phrase('A gap interrupts the last 24 candles.', 'Son 24 mumda veri boşluğu var.');
  if(info.levelStatus==='trend-conflict')return phrase('The 20-candle average opposes the price structure.', '20 mumluk ortalama fiyat yapısına ters.');
  if(info.levelStatus==='wide-stop')return phrase('The structural stop is too far for current volatility.', 'Yapısal stop, mevcut oynaklığa göre fazla uzak.');
  if(info.levelStatus==='volatility')return phrase('Not enough measurable volatility.', 'Ölçülebilir oynaklık yetersiz.');
  if (info.rangeReady === false) return phrase('This model needs a sideways band with room to move across 24 closed candles.',
    'Bu model, 24 kapanmış mumda yeterli genişlikte yatay bir bant arıyor.');
  if (info.rangeReady && info.setup) return info.direction > 0 ?
    phrase('Watch for price to reach the trigger above the band.', 'Fiyatın bandın üstündeki tetiğe ulaşması bekleniyor.') :
    phrase('Watch for price to reach the trigger below the band.', 'Fiyatın bandın altındaki tetiğe ulaşması bekleniyor.');
  if (!info.direction) return phrase('Recent highs and lows do not agree on a direction.', 'Son tepeler ve dipler aynı yönü doğrulamıyor.');
  if (info.setup && info.mode === 'pullback') return phrase('The highs and lows agree. This scenario waits for a retest of the marked level.', 'Tepeler ve dipler aynı yönde. Bu senaryo işaretlenen seviyeye geri çekilmeyi bekliyor.');
  if (info.setup) return phrase('The highs and lows agree. This scenario waits for price to cross the marked trigger.', 'Tepeler ve dipler aynı yönde. Bu senaryo fiyatın işaretli tetiği geçmesini bekliyor.');
  if (info.distance < 0) return phrase('The last close is already beyond the model entry. Wait for a fresh setup.', 'Son kapanış model girişini geçmiş. Yeni bir kurulum bekle.');
  if (info.ratio < 1.5) return phrase('The recent swing leaves less than 1.5R of room to the target.', 'Son salınım hedefe kadar 1,5R’den az alan bırakıyor.');
  return phrase('The last close is too far from this model’s entry.', 'Son kapanış bu modelin giriş seviyesine fazla uzak.');
}

let scenarioOrderNote=null;
let lastComparisonScope=null;
function renderScenarioComparison() {
  const panel = byId('scenario-compare');
  const data = revealed();
  const scope=scenarioReportScope();
  lastComparisonScope=scope;
  panel.hidden = view !== 'bars' || data.length < 12;
  if (panel.hidden) return;
  const selected = setupMode();
  const models = Object.keys(setupLabels).map((mode) => scenarioFor(data, mode,{cadence:Number(loadedInterval)*60})).filter(Boolean);
  // This comparison uses the latest closed series, not the viewport scroll
  // position. A panned, paused, stale or offline chart cannot offer a live trigger.
  const historical=scope==='history';
  const live=scope==='live';
  const ready = models.filter((model) => model.setup).length;
  byId('scenario-ready').textContent = historical?phrase('Historical comparison','Geçmiş karşılaştırması'):
    !live?phrase('No current trigger','Güncel tetik yok'):
    ready?ready+phrase(' to watch',' izlenebilir'):phrase('Waiting','Beklemede');
  if (!panel.open || !byId('chart-drawer').open || activeDrawer !== 'analysis-panel') return;
  const cadence = Number(loadedInterval) * 60;
  const costs = historicalSettings();
  const list = byId('scenario-list');
  const cutoff=data.at(-1)[0]+cadence;
  let contextResult=null;
  if(live&&currentChartLevelMode()==='adaptive'){
    const now=Date.now()/1000;
    const context=adaptiveContextInput({symbol:currentSymbol()[0],interval:loadedInterval,source,view,state},now);
    contextResult=inspectLiveAdaptiveRegime(data,context,cutoff);
    if(contextResult.kind==='no-context'&&!context.nativeAdaptive)requestAdaptiveHourly(context,now);
  }
  const regime=contextResult?.regime??(live&&currentChartLevelMode()==='standard'?scenarioRegime(data,loadedInterval,cutoff):null);
  const ranked=rankContextualScenarios(models,regime);
  if(!scenarioOrderNote){
    scenarioOrderNote=document.createElement('p');
    scenarioOrderNote.className='scenario-sample';
    list.before(scenarioOrderNote);
  }
  scenarioOrderNote.textContent=scenarioOrderingCopy(regime,ranked,phrase)+
    (contextResult?.contextSource==='native-hourly'?phrase(' Verified hourly data from the chart source.',' Grafiğin kaynağından doğrulanmış saatlik veri.'):contextResult?.contextSource==='native-four-hour'?phrase(' Verified 4-hour data from the chart source.',' Grafiğin kaynağından doğrulanmış 4 saatlik veri.'):'');
  const focusMode=list.contains(document.activeElement)?document.activeElement.dataset.mode:null;
  list.replaceChildren(...ranked.map(({model,fit}) => {
    const { mode } = model;
    const review = historical?reviewScenarios(data,model.direction,mode,costs.total,cadence,costs):null;
    const basis = review?historicalComparisonBasis(review):{rate:null,judged:0};
    const percent = basis.rate !== null ? new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
      style: 'percent', maximumFractionDigits: 1,
    }).format(basis.rate) : '';
    const article = document.createElement('article');
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: setupName(mode) });
    button.dataset.mode = mode;
    button.setAttribute('aria-pressed', String(mode === selected));
    const status = document.createElement('strong');
    status.textContent=historical?(model.setup?phrase('Historical trigger','Geçmiş tetik'):phrase('No historical setup','Geçmiş kurulum yok')):
      !live?phrase('No current trigger','Güncel tetik yok'):
      model.setup?(model.direction>0?phrase('↑ Watch trigger','↑ Tetiği izle'):phrase('↓ Watch trigger','↓ Tetiği izle')):phrase('Wait','Bekle');
    const copy=Object.assign(document.createElement('p'),{textContent:!historical&&!live?
      phrase('No current trigger is shown without recent closed candles in the live view.',
        'Canlı görünümde güncel kapanmış mumlar olmadan güncel tetik gösterilmiyor.'):
      historical&&model.setup?phrase('Calculated from historical candles; not a current trigger.',
        'Geçmiş mumlardan hesaplandı; güncel tetik değil.'):scenarioReason(model)});
    if(fit==='matches'&&model.setup)status.textContent+=' · '+phrase('Fits market mode','Piyasa moduna uyuyor');
    article.append(button, status, copy);
    const pin=live&&frozenTradePlan?.mode===mode&&
      matchingTradePlan(frozenTradePlan,{symbol:currentSymbol()[0],interval:loadedInterval,source,view,replay:false})?frozenTradePlan:null;
    const decision=pin?displayedChartLevels(pin):null;
    if(pin){
      status.textContent=decision.levels?
        (decision.kind==='adaptive'?phrase('Adaptive chart reference','Uyarlamalı grafik referansı'):phrase('Standard chart reference','Standart grafik referansı')):
        phrase('Selected chart scenario','Grafikte seçili senaryo');
      copy.textContent='';
      copy.hidden=true;
    }
    const levels=decision?.levels??null;
    const trigger=pin?(levels&&decision.kind==='adaptive'&&latestAdaptiveRead?.plan===pin?
      latestAdaptiveRead.obs?.trigger:decision.trigger):((live||historical)&&model.setup?model.entry:null);
    const graphic=scenarioPreview(document,data,{phrase,levels,trigger,interval:loadedInterval,historical});
    if(graphic)article.append(graphic);
    const detail=pin?
      (decision.kind==='adaptive'?adaptiveDisplayMessage(decision,{phrase,price:priceText}):chartEntryLine(decision,pin,{phrase,price:priceText})):
      null;
    if(detail||Number.isFinite(trigger)){
      const label=historical?phrase('Historical trigger','Geçmiş tetik'):decision?.kind==='adaptive'?phrase('Trial trigger','Deneme tetiği'):phrase('Watch trigger','İzleme tetiği');
      article.append(Object.assign(document.createElement('p'), {
        className: 'scenario-prices',
        textContent:[detail,Number.isFinite(trigger)&&!levels?label+' '+priceText(trigger):null].filter(Boolean).join(' · '),
      }));
    }
    const history = basis.judged ? [
      phrase('Historical', 'Geçmiş') + ' · ' + basis.target + '/' + basis.judged + phrase(' hit target', ' hedefe ulaştı'),
      basis.resolved + phrase(' resolved', ' sonuçlandı'),
      basis.unsettled + phrase(' open or ambiguous', ' açık veya belirsiz'),
      percent ? percent + phrase(' of triggered cases touched target', ' tetiklenen örnekte hedef teması') :
        phrase('too few resolved cases or too many unclear for a percentage', 'yüzde için sonuçlanan örnek az veya belirsizlik yüksek'),
    ] : [review?phrase('No triggered historical cases', 'Geçmişte tetiklenen örnek yok'):
      phrase('Use compare on the chart for the separate historical test.','Ayrı geçmiş testi için grafikte yönleri kıyasla.')];
    article.append(Object.assign(document.createElement('p'), {
      className: 'scenario-sample', textContent: history.join(' · '),
    }));
    return article;
  }));
  if(focusMode)Array.from(list.querySelectorAll('button[data-mode]')).find(b=>b.dataset.mode===focusMode)?.focus({preventScroll:true});
}

function syncTrackSetupAction(scope=scenarioReportScope()) {
  const action=byId('track-setup');
  action.hidden=byId('plan').hidden||scope!=='live';
}

function scenarioReportScope(){
  if(view!=='bars')return 'hidden';
  if(replayEnd!==null||source==='CSV')return 'history';
  return state==='ready'&&chartOffset===0&&autoFollow&&navigator.onLine!==false&&
    !feedWarning&&liveCandidateContext().kind==='ready'?'live':'unavailable';
}

function renderChartScenarioPlan(info){
  const scope=scenarioReportScope();
  const plan=byId('plan'),bias=byId('bias'),reason=byId('reason');
  plan.hidden=!['live','history'].includes(scope)||!info?.setup||Boolean(tracked);
  syncTrackSetupAction(scope);
  byId('track-setup').textContent=phrase('Watch trigger and measure evidence','Tetiği izle ve kanıtı ölç');
  plan.replaceChildren();
  if(!plan.hidden){
    const label=scope==='history'?phrase('Historical trigger','Geçmiş tetik'):
      info.mode==='pullback'?phrase('Retest level','Geri çekilme seviyesi'):phrase('Breakout trigger','Kırılım tetiği');
    const card=document.createElement('div');
    card.append(Object.assign(document.createElement('span'),{textContent:label}),
      Object.assign(document.createElement('b'),{textContent:priceText(info.entry)}));
    plan.append(card);
  }
  if(scope==='hidden')return;
  if(scope==='history'){
    bias.textContent=phrase('Historical scenario','Geçmiş senaryo');
    reason.textContent=phrase('Based on historical candles; this is not a current trigger.',
      'Geçmiş mumlardan hesaplandı; güncel tetik değil.');
  }else if(scope==='unavailable'){
    bias.textContent=phrase('No current trigger','Güncel tetik yok');
    reason.textContent=phrase('A current trigger needs recent closed candles in the live view.',
      'Güncel tetik için canlı görünümde güncel kapanmış mumlar gerekir.');
  }else{
    bias.textContent=info?.setup?(info.direction>0?phrase('Bullish scenario','Yükseliş senaryosu'):
      phrase('Bearish scenario','Düşüş senaryosu')):phrase('Wait for a clear setup','Net bir kurulum bekle');
    reason.textContent=scenarioReason(info);
  }
}

function report(info) {
  const screenshot = view === 'image';
  renderImageScenarios();
  const facts = byId('facts');
  const bias = byId('bias');
  const reason = byId('reason');
  facts.replaceChildren();
  renderChartScenarioPlan(info);
  function fact(name, value) {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
    facts.append(row);
  }
  if (screenshot) {
    bias.textContent = imageMarks.length ? phrase('Image structure', 'Görsel yapısı') : phrase('No readable candle pattern', 'Okunabilir mum deseni yok');
    reason.textContent = imageMarks.length ? phrase('The spider traced candle shapes and mapped the visible price band.', 'Örümcek mum izlerini takip edip grafikteki fiyat bandını belirledi.') :
      phrase('Select just the chart area or try a clear image with contrasting candles.', 'Yalnızca grafik alanını seç veya mumları belirgin bir görsel dene.');
    fact(phrase('Input', 'Girdi'), phrase('Local screenshot', 'Yerel ekran görüntüsü'));
    fact(phrase('Candle-like traces', 'Muma benzeyen izler'), String(imageEvidence.length));
    return;
  }
  if (!bars.length) return;
  const data = revealed();
  fact(phrase('Source', 'Kaynak'), source === 'CSV' ? timeSource(chartBroker) + ' · ' + phrase('user selected', 'kullanıcı seçimi') : source + ' · OHLC');
  if (source !== 'CSV' || chartBroker) {
    fact(phrase('Interval', 'Zaman dilimi'), loadedInterval + 'm');
  }
  if (source !== 'CSV') {
    const age = Date.now() / 1000 - data.at(-1)[0] - Number(loadedInterval) * 60;
    if (replayEnd === null && age > Math.max(20 * 60, Number(loadedInterval) * 60 * 2)) {
      fact(phrase('Freshness', 'Güncellik'), phrase('Older feed · check market hours', 'Eski veri · piyasa saatlerini kontrol et'));
    }
  }
  fact(replayEnd === null ? phrase('Last candle opened', 'Son mumun açılışı') : phrase('Replay candle opened', 'Tekrar mumunun açılışı'), timeLabel(data.at(-1)[0]));
  if (info) {
    fact(phrase('Lookback', 'İncelenen mum'), String(info.count));
    const anchor = timeLabel(data.at(-1)[0]);
    fact(phrase('Rule version · anchor candle', 'Kural sürümü · dayanak mum'), scenarioRuleVersion + ' · ' + anchor);
    fact(phrase('Scenario basis', 'Senaryonun dayanağı'), info.rangeReady !== undefined ?
      phrase('Sideways band across up to 24 closed candles; trigger beyond the band', 'En çok 24 kapanmış mumun yatay bandı; tetik bandın dışında') :
      info.mode === 'pullback' ? phrase('High/low shift plus a retest within the last 24 closed candles', 'En çok 24 kapanmış mumda tepe/dip değişimi ve banda geri çekilme') :
      phrase('High/low shift, SMA20 check and a trigger beyond the band edge', 'Tepe/dip değişimi, SMA20 kontrolü ve bandın dışında tetik'));
    fact(phrase('Price range · low / midpoint / high', 'Fiyat bandı · alt / orta / üst'),
      [info.low, (info.high + info.low) / 2, info.high].map((price) => priceText(price)).join(' / '));
    fact(phrase('High shift', 'Tepe farkı'), format(info.highShift));
    fact(phrase('Low shift', 'Dip farkı'), format(info.lowShift));
    fact(phrase('Average true range', 'Ortalama gerçek aralık'), format(info.atr));
    const lastBreak = info.lastBreak;
    fact(phrase('Latest confirmed break', 'Son teyitli kırılım'), lastBreak ? lastBreak.kind + ' ' + (lastBreak.side > 0 ? '↑ ' : '↓ ') + format(lastBreak.price) : '—');
    if (source !== 'CSV') {
      const higher = info.higher;
      const higherLabel = higher?.direction > 0 ? phrase('upward', 'yukarı') : higher?.direction < 0 ? phrase('downward', 'aşağı') :
        higher ? phrase('mixed', 'karışık') : phrase('insufficient closed candles', 'yeterli kapanmış mum yok');
      const conflict = higher?.direction && info.direction && higher.direction !== info.direction;
      fact(phrase('Higher timeframe', 'Üst zaman dilimi'), info.higherInterval + 'm · ' + higherLabel + (conflict ? phrase(' · conflicts with setup', ' · senaryoyla çelişiyor') : ''));
      const comparison = info.comparison;
      const summary = comparison ? [
        comparison.high ? phrase('high diverges', 'tepeler ayrışıyor') : '',
        comparison.low ? phrase('low diverges', 'dipler ayrışıyor') : '',
      ].filter(Boolean).join(' / ') || phrase('no range divergence', 'aralık ayrışması yok') :
        comparisonState === 'loading' ? phrase('loading', 'yükleniyor') : phrase('insufficient matching candles', 'yeterli eşleşen mum yok');
      fact('SMT · ' + peerSymbol()[0], summary + (comparison ? ' · ' + comparison.count : ''));
    }
  }
}

const reviewParts = [
  ['review-spread', 'Spread', 'Spread'],
  ['review-fee', 'Fees', 'Komisyon'],
  ['review-slippage', 'Slippage', 'Kayma'],
];

const baselineReviewPreferences={costs:['','','',''],horizon:reviewHorizon};
let lastValidReviewPreferences=baselineReviewPreferences;
function currentReviewPreferences(){
  const fields=reviewCostFields.map(id=>byId(id));
  if(fields.some(field=>field?.validity?.badInput))return null;
  return normalizeReviewSettings({costs:fields.map(field=>field?.value??''),
    horizon:resolveReviewHorizon(byId('review-horizon')?.value)});
}
function applyReviewPreferences(value){
  if(!value)return;
  reviewCostFields.forEach((id,i)=>{byId(id).value=value.costs[i];});
  byId('review-horizon').value=String(value.horizon);
  lastValidReviewPreferences=value;
}
function saveReviewPreferences(){
  const value=currentReviewPreferences();
  if(!value)return;
  lastValidReviewPreferences=value;
  try{localStorage.setItem(reviewSettingsKey,JSON.stringify(value));}catch{}
}

function historicalSettings() {
  const {costs,horizon}=currentReviewPreferences()??lastValidReviewPreferences;
  return {...reviewCosts(...costs),specified:costs.some(value=>value!==''),horizon};
}

function reviewInputs(onChange) {
  const legacy = byId('review-cost');
  if(legacy.type==='number'&&legacy.value==='0'){legacy.value='';legacy.placeholder='0';}
  const bridge = document.createElement('fieldset');
  const heading = document.createElement('legend');
  bridge.id = 'review-assumptions';
  bridge.className = 'review-assumptions';
  heading.id = 'review-assumptions-label';
  bridge.append(heading);
  const fields = document.createElement('div');
  fields.className = 'review-assumption-fields';
  for (const [id] of reviewParts) {
    const label = document.createElement('label');
    const caption = document.createElement('span');
    caption.id = id + '-label';
    const input = document.createElement('input');
    Object.assign(input, { id, type: 'number', min: 0, max: 1000, step: 'any', inputMode: 'decimal', placeholder: '0' });
    label.append(caption, input);
    fields.append(label);
    input.addEventListener('input', onChange);
  }
  const label = document.createElement('label');
  const caption = document.createElement('span');
  caption.id = 'review-horizon-label';
  const select = document.createElement('select');
  select.id = 'review-horizon';
  for (const n of reviewHorizons) select.append(Object.assign(document.createElement('option'), { value: String(n), textContent: String(n) }));
  select.value = String(reviewHorizon);
  select.addEventListener('change', onChange);
  label.append(caption, select);
  fields.append(label);
  const validityNote=Object.assign(document.createElement('p'),{id:'review-assumptions-validity'});
  validityNote.setAttribute('role','status');
  bridge.append(fields,Object.assign(document.createElement('p'),{id:'review-assumptions-note'}),validityNote);
  const legacyField = legacy.closest('label') || legacy;
  const advanced = document.createElement('details');
  advanced.className = 'focus-disclosure';
  const title = Object.assign(document.createElement('summary'), { id: 'review-details-title' });
  legacyField.before(advanced);
  advanced.append(title, legacyField, bridge);
}

function reviewCostSummary(cost) {
  const value = amount => format(amount) + ' bp';
  if(cost.specified===false)return phrase(
    'Costs not entered · simulation assumes 0 bp','Masraf girilmedi · simülasyonda 0 bp varsayılıyor');
  return cost.split ?
    [value(cost.total) + phrase(' round trip', ' toplam gidiş-dönüş'), 'spread ' + value(cost.spread),
      phrase('fees ', 'komisyon ') + value(cost.fee), phrase('slippage ', 'kayma ') + value(cost.slippage)].join(' · ') :
    value(cost.total) + phrase(' round trip, all-in field', ' toplam gidiş-dönüş, tek maliyet alanı');
}

function renderReviewControls() {
  const label = byId('review-assumptions-label');
  if (!label) return;
  label.textContent = phrase('Simulation assumptions', 'Simülasyon varsayımları');
  byId('review-details-title').textContent = phrase('Cost and test settings', 'Maliyet ve test ayarları');
  for (const [id, english, turkish] of reviewParts) byId(id + '-label').textContent = phrase(english, turkish) + ' (bp)';
  byId('review-horizon-label').textContent = phrase('Outcome window (candles)', 'Sonuç penceresi (mum)');
  byId('review-assumptions-note').textContent = phrase(
    'Basis points are round-trip. Filling any breakdown field replaces the single all-in cost above. Blank settings use that field (default: zero).',
    'Baz puanlar gidiş-dönüş içindir. Ayrı kalemlerden biri girilirse üstteki tek maliyet alanının yerine toplamları kullanılır. Alanlar boşsa tek maliyet geçerlidir (varsayılan: sıfır).');
  const validity=byId('review-assumptions-validity');
  if(validity){
    const invalid=!currentReviewPreferences();
    const copy=invalid?phrase('Enter an amount from 0 to 1000 bp in each filled field. The last valid settings are still in use.',
      'Dolu alanlara 0–1000 bp arasında bir değer gir. Son geçerli ayarlar kullanılmaya devam ediyor.'):'';
    if(validity.textContent!==copy)validity.textContent=copy;
    validity.hidden=!invalid;
  }
}

let adamReviewSnapshot=null;
function renderReview(info, data) {
  adamReviewSnapshot=null;
  const target = byId('validation-counts');
  const bar = byId('validation-bar');
  const summary = byId('validation-summary');
  const net = byId('review-net');
  target.replaceChildren();
  bar.replaceChildren();
  net.textContent = '';
  if (!info?.direction) {
    summary.textContent = phrase('Waiting for a directional structure', 'Yönlü yapı bekleniyor');
    return;
  }
  const costs = historicalSettings();
  const result=reviewScenarios(data, info.direction, info.mode, costs.total, Number(loadedInterval) * 60, costs);
  const { counts, total, resolved, meanNet }=result;
  const scope=adamReviewIdentity(data,info,costs);
  const stats=adamReviewStats(result);
  if(scope&&stats)adamReviewSnapshot={scope,stats,mode:info.mode,direction:info.direction,costs};
  const labels = [
    ['target', 'Target', 'Hedef', '#73daba'], ['stop', 'Invalidated', 'Geçersiz', '#fa8aa5'],
    ['open', 'Unresolved', 'Sonuçlanmadı', '#a8a7e7'], ['untriggered', 'No trigger', 'Tetiklenmedi', '#64748b'],
    ['ambiguous', 'Ambiguous', 'Belirsiz', '#ffd49d'],
  ];
  const side = info.direction > 0 ? phrase('Bullish', 'Yükseliş') : phrase('Bearish', 'Düşüş');
  summary.textContent = setupName(info.mode) + ' · ' + side + ' · ' + total + phrase(' historical cases', ' geçmiş örnek') +
    ' · ' + costs.horizon + phrase(' candle window', ' mumluk pencere') + (total < 20 ? phrase(' · small sample', ' · küçük örneklem') : '');
  net.textContent = meanNet === null ? phrase('No resolved examples for a net result.', 'Net sonuç için tamamlanmış örnek yok.') :
    phrase('Estimated net average: ', 'Tahmini net ortalama: ') + format(meanNet) + 'R · ' + resolved + phrase(' resolved', ' tamamlanan örnek');
  labels.forEach(([key, english, turkish, color]) => {
    const count = counts[key];
    const group = document.createElement('div');
    const value = total >= 20 ? count + ' · ' + Math.round(count / total * 100) + '%' : String(count);
    group.append(Object.assign(document.createElement('dt'), { textContent: phrase(english, turkish) }), Object.assign(document.createElement('dd'), { textContent: value }));
    target.append(group);
    if (!count) return;
    const segment = document.createElement('span');
    segment.style.flexGrow = count;
    segment.style.background = color;
    bar.append(segment);
  });
}

let researchControls = null;
let researchSaved = null;
let researchBusy = false;
let researchRunning = null;
let researchJob = null;
let researchCancelled = false;
let researchError = false;
let portableResearchError = false, portableResearchTimedOut = false;

function researchElement(tag, text = '') {
  return Object.assign(document.createElement(tag), { textContent: text });
}

function prepareResearch(data,{syncControls=true}={}) {
  const archiveId=archiveKey();
  const archive = archives.get(archiveId);
  const control = byId('benchmark-archive');
  const archiveReady = Boolean(archive?.series?.length);
  const useArchive = control.checked;
  const archiveMissing = useArchive && !archiveReady;
  const archiveState=archiveMissing?archiveLookups.get(archiveId):null;
  // Do not silently substitute current candles for an explicitly selected archive.
  // Keep the checked control enabled so the user can switch back on purpose.
  if(syncControls)control.disabled = !archiveReady && !useArchive;
  const viewable = view === 'bars';
  const historical=chartOffset>0||replayEnd!==null;
  const cutoff=historical?chartHistoryPrefix(data,chartOffset).at(-1)?.[0]??null:null;
  const dataset = !viewable || (historical && cutoff === null) ? [] :
    useArchive ? (archiveReady ? archive.series : []) : state === 'ready' ? bars : [];
  const size = researchSampleRange(dataset, cutoff);
  const costs = historicalSettings();
  const interval = useArchive ? byId('lens').value : loadedInterval || byId('lens').value;
  const broker = useArchive ? archiveBroker() : source === 'CSV' ? chartBroker : '';
  const provider = useArchive ? 'CSV archive' : source || 'OHLC';
  const symbol = currentSymbol()[0];
  const mode = setupMode();
  const ceiling = researchSampleCeiling(size.candles, costs.horizon);
  const key = JSON.stringify([symbol, provider, broker, interval, mode, cutoff, costs, size.start, size.end, size.dates]);
  return { size, dataset, key, ceiling, archiveMissing, archiveState,
    valid: viewable && !archiveMissing && Number(interval) > 0 && ceiling.earlier.maxCases + ceiling.later.maxCases > 0,
    settings: { symbol, source: provider, broker, interval, mode, horizon: costs.horizon, cost: costs, cap: maxResearchCandles, cutoff } };
}

function mountResearchControls(target) {
  if (researchControls) return researchControls;
  const block = document.createElement('section');
  block.className = 'review-assumptions research-controls';
  const preview = researchElement('p');
  preview.setAttribute('role', 'status');
  preview.tabIndex = -1;
  const load = researchElement('button');
  const save = researchElement('button');
  const cancel = researchElement('button');
  const openArchive = researchElement('button');
  load.type = save.type = cancel.type = openArchive.type = 'button';
  cancel.hidden = true;
  const actions = document.createElement('div');
  actions.className = 'paper-replay-actions';
  actions.append(load, cancel, openArchive, save);
  const pair=mountWorkshopPairControls(actions,()=>renderBenchmark(revealed()),document);
  pair.save.addEventListener('click',()=>{
    const comparison=researchSaved?.comparison;
    if(comparison)downloadResearchJSON(comparison,'adam-iki-senaryo-karsilastirma.json',2);
  });
  const portability=researchElement('details'), portableTitle=researchElement('summary'), portableNote=researchElement('p');
  const portableExport=researchElement('button'),portableImport=researchElement('button');
  portableExport.type=portableImport.type='button';
  const portableFile=researchElement('input');
  portableFile.type='file';portableFile.accept='.json,application/json';portableFile.hidden=true;
  const portableStatus=researchElement('p');portableStatus.setAttribute('role','status');
  portability.append(portableTitle,portableNote,portableExport,portableImport,portableFile,portableStatus);
  block.append(preview, actions,portability);
  target.before(block);
  const reportContext=mountWorkshopContextCard(target);
  load.addEventListener('click', runResearchFromChart);
  save.addEventListener('click', exportResearchReport);
  openArchive.addEventListener('click', () => {
    openChartDrawer('history');
    archiveImport.open = true;
    archiveImportTitle.focus();
  });
  cancel.addEventListener('click', () => {
    if (!researchJob || researchJob.signal.aborted) return;
    researchJob.abort();
  });
  portableExport.addEventListener('click',()=>{
    const packet=researchSaved?.portable;
    if(packet)downloadResearchJSON(packet,'adam-yerel-test-paketi.json');
  });
  portableImport.addEventListener('click',()=>portableFile.click());
  portableFile.addEventListener('change',()=>{
    const file=portableFile.files?.[0];portableFile.value='';
    if(file)void rerunPortableResearch(file);
  });
  researchControls = { reportContext, preview, load, save, cancel,openArchive,pair,portableTitle,portableNote,portableExport,portableImport,portableStatus };
  return researchControls;
}

function focusResearchControl(target) {
  if(target?.isConnected&&!target.disabled&&target.getClientRects().length)target.focus();
}

async function runResearchFromChart(_event,owned){
  if(researchBusy)return {kind:'busy'};
  const job=prepareResearch(revealed());
  if(!job.valid)return {kind:'unavailable'};
  if(owned&&adamWorkshopRunGate(owned.preview,currentAdamResearchPreflight(),Date.now())!=='ready')
    return {kind:'changed'};
  if(owned?.controller.signal.aborted)return {kind:'cancelled'};
  const focusCancel = researchControls?.load && document.activeElement === researchControls.load;
  const secondMode=optionalWorkshopMode(researchControls?.pair.select.value,job.settings.mode);
  researchBusy = true;
  const jobController = researchJob = owned?.controller??new AbortController();
  researchRunning={settings:job.settings,candles:job.size.candles,modes:[job.settings.mode,secondMode].filter(Boolean)};
  portableResearchTimedOut = portableResearchError = researchError = researchCancelled = false;
  renderBenchmark(revealed());
  if(focusCancel)focusResearchControl(researchControls.cancel);
  try {
    // Copy the selected candles/settings once. Price refreshes and control edits
    // cannot change the running report or a previously calculated result.
    const candles = Object.freeze(job.dataset.slice(job.size.start, job.size.end).map(bar => Object.freeze(bar.slice(0,5))));
    const createdAt = new Date().toISOString();
    const settings={ ...job.settings, createdAt };
    const report=await runResearchReport(candles,settings,jobController.signal);
    jobController.signal.throwIfAborted();
    let comparison=null;
    if(secondMode){
      const second=await runResearchReport(candles,{...settings,mode:secondMode},jobController.signal);
      jobController.signal.throwIfAborted();
      comparison=compareWorkshopReports(report,second);
      if(!comparison)throw Error('comparison-input');
    }
    researchSaved = { key: job.key, dataset: job.dataset, report, candles,comparison,secondMode,portable:makePortableResearch(report,candles,{secondMode}) };
    return {kind:'ready',record:researchSaved};
  } catch {
    researchCancelled = jobController.signal.aborted;
    researchError = !researchCancelled;
    return {kind:researchCancelled?'cancelled':'error'};
  } finally {
    const restoreFocus = document.activeElement === researchControls?.cancel;
    researchJob = null;
    researchRunning = null;
    researchBusy = false;
    renderBenchmark(revealed());
    if(restoreFocus&&researchControls)focusResearchControl(
      researchControls.load.disabled?researchControls.preview:researchControls.load);
  }
}

async function rerunPortableResearch(file){
  if(researchBusy)return;
  const focusCancel=researchControls?.portableImport&&document.activeElement===researchControls.portableImport;
  researchBusy=true;portableResearchTimedOut=portableResearchError=researchCancelled=researchError=false;
  const controller=researchJob=new AbortController();
  researchRunning={imported:true};
  renderBenchmark(revealed());
  if(focusCancel)focusResearchControl(researchControls.cancel);
  try{
    if(file.size>maxPortableBytes)throw Error('research-packet');
    const {settings,candles,sha256,secondMode}=await withinRequestBudget([controller.signal],15000,async signal=>{
      const raw=await file.text();
      signal.throwIfAborted();
      return readPortableResearch(raw);
    });
    controller.signal.throwIfAborted();
    researchRunning={settings,candles:candles.length,modes:[settings.mode,secondMode].filter(Boolean),imported:true};
    renderBenchmark(revealed());
    const input={...settings,fingerprint:sha256,createdAt:new Date().toISOString()};
    const report=await runResearchReport(candles,input,controller.signal);
    controller.signal.throwIfAborted();
    let comparison=null;
    if(secondMode){
      const second=await runResearchReport(candles,{...input,mode:secondMode},controller.signal);
      controller.signal.throwIfAborted();
      comparison=compareWorkshopReports(report,second);
      if(!comparison)throw Error('comparison-input');
    }
    researchSaved={report,candles,imported:true,comparison,secondMode,portable:makePortableResearch(report,candles,{secondMode})};
  }catch(error){
    researchCancelled=controller.signal.aborted;
    portableResearchTimedOut=!researchCancelled&&error?.name==='TimeoutError';
    portableResearchError=!researchCancelled&&!portableResearchTimedOut;
  }finally{
    const restoreFocus=document.activeElement===researchControls?.cancel;
    researchJob=null;researchRunning=null;researchBusy=false;renderBenchmark(revealed());
    if(restoreFocus&&researchControls){
      const title=researchControls.portableTitle;
      focusResearchControl(title.parentElement.open?researchControls.portableImport:title);
    }
  }
}

function downloadResearchJSON(data,name,spacing){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,spacing)],{type:'application/json'}));
  const link=document.createElement('a');Object.assign(link,{href:url,download:name});link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function exportResearchReport() {
  const report=researchSaved?.report;
  if(!report)return;
  const instrument=report.source.symbol.replace(/[^a-zA-Z0-9-]/g,'-').slice(0,40);
  downloadResearchJSON(report,'adam-test-'+instrument+'-'+report.createdAt.replace(/[:.]/g,'-')+'.json',2);
}

function renderResearchReport(target, report) {
  const asR = n => n === null ? '—' : format(n) + 'R';
  const text = researchElement;
  const dates = stamps => stamps.length ? stamps.map(dateOnly).join(' → ') + ' UTC' : '—';
  const stability = periodStability(report.periods.laterSegments);
  if (stability.kind !== 'none') {
    const labels = {
      small: ['Too few resolved setups for a stable comparison.', 'Tutarlılığı değerlendirmek için sonuçlanan örnek sayısı az.'],
      positive: ['Net means were positive in all later segments.', 'Sonraki bölümlerin tümünde net ortalama pozitif.'],
      negative: ['Net means were negative in all later segments.', 'Sonraki bölümlerin tümünde net ortalama negatif.'],
      mixed: ['Net means varied across later segments.', 'Net ortalama sonraki bölümlerde farklılaştı.'],
      flat: ['Net means were zero across the later segments.', 'Sonraki bölümlerin net ortalaması sıfır.'],
    };
    const overview = text('details');
    overview.className = 'panel review-period research-stability';
    overview.append(text('summary', phrase('Consistency by period', 'Dönemlere göre tutarlılık')),
      text('p', phrase(...labels[stability.kind])),
      text('p', stability.values.map((v,i) => (i+1) + ': ' + asR(v) + ' · n=' + stability.resolved[i]).join(' / ')),
      text('p', phrase('Later-period sections, minimum 20 resolved setups per section. Historical evidence, not a forecast.',
        'Sonraki dönemin bölümleri, bölüm başına en az 20 sonuçlanan örnek. Bu bir geçmiş ölçümüdür, tahmin değildir.')));
    target.append(overview);
  }
  const instantSummary = text('details');
  instantSummary.className = 'panel review-period research-local-summary';
  instantSummary.append(text('summary', phrase('Show report summary', 'Rapor özetini gör')),
    text('pre', formatAdamReport(report, language ? 'tr-TR' : 'en-GB')));
  target.prepend(instantSummary);
  const evidence = formatWorkshopEvidence(report, language ? 'tr-TR' : 'en-GB');
  if(evidence) {
    const card=text('section');
    card.className='panel review-period research-evidence-brief';
    card.dataset.kind=evidence.kind;
    card.append(text('strong',phrase('Test result · later period','Test sonucu · sonraki dönem')),text('p',evidence.headline));
    const source=report.source;
    if(source&&evidence.compact){
      const rows=[
        [phrase('Data source','Veri kaynağı'),[source.symbol,source.broker||source.provider].filter(Boolean).join(' · ')],
        [phrase('Resolved setups','Sonuçlanan örnek'),evidence.compact.sampleCount],
        [phrase('Average after costs','Maliyet sonrası ortalama'),evidence.compact.afterCosts]
      ];
      const brief=text('dl');
      for(const [label,value] of rows){
        const group=text('div');group.append(text('dt',label),text('dd',value));brief.append(group);
      }
      card.append(brief);
    }
    if(evidence.facts?.length) {
      const extra=text('details');
      extra.append(text('summary',evidence.title));
      const facts=text('dl');
      for(const row of evidence.facts) {
        const group=text('div');group.append(text('dt',row.label),text('dd',row.value));facts.append(group);
      }
      extra.append(facts);
      if(evidence.caveat)extra.append(text('p',evidence.caveat));
      card.append(extra);
    }
    target.prepend(card);
  }
  if(report.adaptation)renderAdaptationReview(target,report.adaptation,{phrase,format,element:text});
  const groups = [
    [report.periods.earlier, phrase('Earlier period · 70%', 'Önceki dönem · %70')],
    [report.periods.later, phrase('Later holdout · 30%', 'Sonraki bağımsız test · %30')],
  ];
  const periodDetails = text('details');
  periodDetails.className = 'panel research-method';
  periodDetails.append(text('summary', phrase('Period breakdown','Dönem ayrıntıları')));
  for (const [period, label] of groups) {
    const card = document.createElement('article');
    card.className = 'panel review-period';
    const counts = period.counts;
    card.append(text('strong', label),
      text('p', dates(period.dates) + ' · ' + period.candles + phrase(' closed candles', ' kapanmış mum')),
      text('p', period.total + phrase(' setups · ', ' kurulum · ') + period.triggered + phrase(' triggered including uncertain entries · ', ' tetiklenen (belirsiz giriş dâhil) · ') +
        period.resolved + phrase(' resolved · ', ' sonuçlanan · ') + period.unresolvable + phrase(' unresolvable', ' sonucu belirlenemeyen')),
      text('p', [counts.target + phrase(' target', ' hedef'), counts.stop + ' stop', counts.open + phrase(' open', ' açık'),
        counts.ambiguous + phrase(' ambiguous', ' belirsiz'), counts.gap + phrase(' with missing candles', ' eksik mumlu'),
        counts.untriggered + phrase(' untriggered', ' tetiklenmedi')].join(' · ')),
      text('p', phrase('Net mean (resolved only): ', 'Net ortalama (yalnız sonuçlananlar): ') + asR(period.meanNet) + ' · ' +
        phrase('Drawdown: ', 'En büyük düşüş: ') + asR(period.maxDrawdown) + ' · ' +
        phrase('Consecutive net losses: ', 'Arka arkaya net kayıp: ') + (period.maxLossStreak ?? '—')),
      text('p', phrase('Long-only control, same windows: ', 'Yalnız alış kontrolü, aynı zaman pencereleri: ') + asR(period.baseline.meanNet) + ' · n=' + period.baseline.windows),
      text('p', phrase('Only windows with both results (rule / control): ', 'Yalnız iki sonucu da olan pencereler (kural / kontrol): ') +
        asR(period.paired.meanRule) + ' / ' + asR(period.paired.meanBaseline) + ' · n=' + period.paired.windows));
    if (period.resolved < 20) card.append(text('p', phrase('Small sample; no robust comparison.', 'Örneklem küçük; güvenilir kıyas için yetersiz.')));
    periodDetails.append(card);
  }
  target.append(periodDetails);
  const methods = document.createElement('details');
  methods.className = 'panel review-period research-method';
  methods.append(text('summary', phrase('How to read the control and assumptions', 'Kontrolü ve varsayımları nasıl okumalı?')),
    text('p', phrase('The control takes a hypothetical long at the next bar open and exits at the last close of the scheduled window. It uses the same eligible time windows, initial risk dimension and round-trip basis points, but not the rule’s entry, exit or holding time.',
      'Kontrol, sonraki mumun açılışında varsayımsal alış yapar ve planlanan pencerenin son kapanışında çıkar. Aynı zaman pencereleri, başlangıç risk birimi ve gidiş-dönüş baz puanları kullanılır; kuralın giriş, çıkış veya pozisyonda kalma süresi kopyalanmaz.')),
    text('p', phrase('Missing candles, ambiguous fills and unresolved windows do not receive a fabricated return. Paired results omit unknown rule outcomes. Missing or unknown outcomes interrupt the observable loss streak.',
      'Eksik mumlu, belirsiz veya açık kalan örneklere getiri uydurulmaz. İkili karşılaştırmada kuralın bilinmeyen sonuçları yoktur. Belirsiz sonuçlar gözlemlenebilen kayıp serisini keser.')),
    text('p', phrase('R is a unit of the setup’s initial stop distance, not an account return. Historical outcomes are not a forecast.',
      'R, kurulumun ilk stop uzaklığıdır; hesap getirisi değildir. Geçmiş sonuçlar tahmin değildir.')));
  mountResearchCases(target,{report,candles:researchSaved?.candles,phrase,timeLabel,format});
  appendBreakoutComparison(target,compareBreakoutContext(researchSaved?.candles,report.source.intervalMinutes),{phrase});
  const filterAudit=auditBreakoutFilters(researchSaved?.candles,report.periods.later.cases,
    report.source.intervalMinutes,report.settings.cost.total);
  appendBreakoutFilterAudit(target,filterAudit,{phrase,cost:report.settings.cost.total,format});
  target.append(methods);

  const later = report.periods.later;
  const diagnostics = document.createElement('details');
  diagnostics.className = 'panel review-period research-method';
  const names = {
    up: ['Trending up', 'Yükseliş yönlü'], down: ['Trending down', 'Düşüş yönlü'], range: ['Range', 'Yatay'],
    low: ['Low relative volatility', 'Düşük göreli oynaklık'], normal: ['Normal relative volatility', 'Normal göreli oynaklık'],
    high: ['High relative volatility', 'Yüksek göreli oynaklık'],
  };
  const stress = { spread: ['Spread', 'Spread'], fee: ['Fees', 'Komisyon'], slippage: ['Slippage', 'Kayma'], combined: ['Combined', 'Birleşik'] };
  diagnostics.append(text('summary', phrase('Later period: regime, cost stress and consistency', 'Sonraki dönem: piyasa koşulu, maliyet stresi ve tutarlılık')),
    text('p', phrase('Regime uses only the 24 previous closed candles. Direction measures price efficiency; volatility compares recent ranges with that same lookback.',
      'Piyasa koşulu yalnızca önceki 24 kapanmış mumdan hesaplanır. Yön hareketin tutarlılığına, oynaklık son aralıkların aynı geçmişe oranına bakar.')));
  for (const group of [later.regime.trend, later.regime.volatility]) {
    for (const [name, row] of Object.entries(group)) {
      diagnostics.append(text('p', phrase(...names[name]) + ' · n=' + row.resolved + ' · ' +
        phrase('net ', 'net ') + asR(row.meanNet) + ' · ' + phrase('unresolvable ', 'belirsiz/açık/eksik ') + row.unresolvable));
    }
  }
  for (const row of later.stress) {
    diagnostics.append(text('p', phrase(...stress[row.id]) + ' +' + (row.spread + row.fee + row.slippage) + ' bp · ' +
      phrase('total cost ', 'toplam maliyet ') + row.totalCostBps + ' bp · ' + phrase('rule net ', 'kural net ') + asR(row.meanNet) +
      ' · ' + phrase('control net ', 'kontrol net ') + asR(row.baseline.meanNet) + ' · ' +
      phrase('drawdown ', 'düşüş ') + asR(row.maxDrawdown)));
  }
  report.periods.laterSegments.forEach((row, i) => diagnostics.append(text('p', (i + 1) + '. ' + dates(row.dates) + ' · n=' + row.resolved + ' · ' +
    phrase('net ', 'net ') + asR(row.meanNet) + ' · ' + phrase('drawdown ', 'düşüş ') + asR(row.maxDrawdown))));
  target.append(diagnostics);
}

function renderBenchmark(data) {
  if(chartQuestion?.marketCompare||chartQuestion?.pairSummary||chartQuestion?.researchPreflight)renderChartAnswer();
  renderReviewControls();
  if (!byId('validation').open) return;
  const target = byId('benchmark-periods');
  const status = byId('benchmark-status');
  const fields = mountResearchControls(target);
  const input = prepareResearch(data);
  const ceiling = input.ceiling;
  const wanted = Math.ceil((24 + 20 * ceiling.horizon) * 10 / 3);
  const segments = ceiling.laterSegments.map(segment=>segment.maxCases);
  const shortStability = segments.some(count=>count<minimumStabilityCases);
  const minimum = minResearchStabilityCandles(ceiling.horizon, minimumStabilityCases);
  const stabilityCeiling = shortStability ? ' '+phrase(
    'Maximum test windows in each later section: ', 'Sonraki dönemin üç bölümüne sığabilecek pencere: ') +
    segments.join(' / ') + '. ' + phrase('At least ', 'Her bölüme ') + minimumStabilityCases +
    phrase(' windows fit in each section with at least ', ' pencere sığması için en az ') +
    new Intl.NumberFormat(language ? 'tr-TR' : 'en-GB').format(minimum) +
    phrase(' matching closed candles. Actual resolved cases may be fewer.', ' eşleşen kapanmış mum gerekir. Sonuçlanan örnek daha az olabilir.') : '';
  const sourceLabel = input.settings.source === 'CSV archive' ? phrase('Local CSV archive', 'Yerel CSV arşivi') : input.settings.source;
  const isLocal = input.settings.source === 'CSV archive' || input.settings.source === 'CSV';
  const inputLimit = isLocal
    ? phrase('Local CSV · newest up to 30,000 eligible candles.', 'Yerel CSV · en yeni uygun 30.000 muma kadar.')
    : phrase('Public feed · up to 720 closed candles; the provider may return fewer.',
      'Herkese açık kaynak · en fazla 720 kapanmış mum; sağlayıcı daha az verebilir.');
  fields.pair.update({primary:input.settings.mode,busy:researchBusy,canExport:!!researchSaved?.comparison,phrase,setupName});
  const second=optionalWorkshopMode(fields.pair.select.value,input.settings.mode);
  fields.load.textContent = researchBusy ? phrase('Running…', 'Hesaplanıyor…') : second?
    phrase('Compare scenarios','Senaryoları karşılaştır') : phrase('Run historical test', 'Geçmiş testi çalıştır');
  fields.save.textContent = phrase('Export frozen report (JSON)', 'Sabit raporu indir (JSON)');
  fields.load.disabled = researchBusy || !input.valid;
  fields.save.disabled = !researchSaved;
  fields.openArchive.textContent = phrase('Add matching CSV in Archive', 'Eşleşen CSV’yi arşive ekle');
  fields.openArchive.hidden = !input.archiveMissing && input.size.candles > 0 && !shortStability;
  fields.openArchive.disabled = researchBusy||input.archiveState==='loading';
  fields.portableTitle.textContent=phrase('Repeat this test on another device','Bu testi başka cihazda tekrarla');
  fields.portableNote.textContent=phrase(
    'Local CSV only. The package contains the selected candles and settings; nothing is uploaded. Imported packages are recalculated, not treated as live data.',
    'Yalnızca yerel CSV için. Paket seçili mumları ve ayarları içerir; hiçbir şey yüklenmez. Açılan paket yeniden hesaplanır, canlı veri sayılmaz.');
  fields.portableExport.textContent=researchSaved?.portable?.secondMode?
    phrase('Download two-scenario test package','İki senaryolu test paketini indir'):
    phrase('Download local test package','Yerel test paketini indir');
  fields.portableExport.disabled=researchBusy||!researchSaved?.portable;
  fields.portableImport.textContent=phrase('Repeat from test package','Test paketinden tekrarla');
  fields.portableImport.disabled=researchBusy;
  fields.portableStatus.textContent=portableResearchTimedOut?phrase(
    'Reading the test package timed out. The previous report is unchanged.',
    'Test paketi zamanında okunamadı. Önceki rapor değişmedi.'):portableResearchError?phrase(
    'The file did not match the supported test format or candle fingerprint. The previous report is unchanged.',
    'Dosya desteklenen test biçimine veya mum doğrulamasına uymadı. Önceki rapor değişmedi.'):'';
  fields.cancel.hidden = !researchBusy;
  fields.cancel.textContent = phrase('Cancel test', 'Testi durdur');
  fields.preview.textContent = input.archiveState==='loading'?phrase(
    'Looking for the selected local archive…','Seçilen yerel arşiv aranıyor…'):
    input.archiveState==='unavailable'?phrase(
      'The browser could not read the selected archive. No chart data was substituted.',
      'Tarayıcı seçili arşivi okuyamadı. Yerine grafik verisi kullanılmadı.'):
    input.archiveMissing ? phrase(
    'The selected archive is unavailable. Load the matching symbol, timeframe and broker archive, or uncheck archive to use chart candles.',
    'Seçili arşiv kullanılamıyor. Aynı sembol, zaman dilimi ve aracı kurum arşivini yükle ya da grafik mumlarını kullanmak için arşiv seçimini kaldır.') :
    !input.size.candles ? phrase('Load closed candles or select a local CSV archive.', 'Kapanmış mumları yükle veya yerel CSV arşivini seç.') :
    [input.settings.symbol, input.settings.broker || sourceLabel, input.settings.interval + phrase(' min', ' dk'), input.size.candles + phrase(' closed candles', ' kapanmış mum')].join(' · ') +
    '. ' + (Number.isFinite(input.settings.cutoff)?phrase('Data ends at the last candle in the selected view: ',
      'Veri, seçili görünümün son mumunda bitiyor: ')+timeLabel(input.settings.cutoff)+'. ':'') +
    inputLimit + ' ' + phrase('Before filtering, at most ', 'Filtrelerden önce en fazla ') + ceiling.earlier.maxCases + ' / ' + ceiling.later.maxCases +
    phrase(' complete outcome windows fit in earlier / later data.', ' sonuç penceresi önceki / sonraki döneme sığar.') +
    (ceiling.later.maxCases < 20 ? ' ' + phrase('Short sample: use this test to explore, not validate performance. Try a longer same-source CSV archive; roughly ',
      'Kısa örneklem: bu testi performansı doğrulamak için değil, incelemek için kullan. Aynı kaynaktan daha uzun bir CSV arşivi dene; yaklaşık ') +
      wanted + phrase(' candles are needed even to fit 20 later windows. Actual resolved cases may be fewer.', ' mum, sonraki döneme 20 pencere sığdırmak için bile gerekir. Çözülebilen örnek daha az olabilir.') : '') +
    stabilityCeiling + phrase(' Spread, fees and slippage here are assumptions, not measured broker fills.',
      ' Buradaki spread, komisyon ve kayma varsayımdır; aracı kurumda ölçülmüş emir masrafı değildir.') + (input.size.available > input.size.candles ? ' ' + phrase('Only the latest ', 'Yalnızca en son ') + maxResearchCandles + phrase(' candles are included.', ' mum dahil edilir.') : '');
  const report = researchSaved?.report;
  const stale = report && !researchSaved.imported && (researchSaved.key !== input.key || researchSaved.dataset !== input.dataset || (researchSaved.secondMode??'')!==second);
  fields.reportContext({report,input,stale,imported:researchSaved?.imported,run:researchRunning,phrase,time:timeLabel,
    reportSecondMode:researchSaved?.secondMode,currentSecondMode:second,modeName:setupName});
  status.textContent = [researchCancelled ? phrase('Test cancelled. Any previous report is unchanged.', 'Test durduruldu. Önceki rapor varsa değişmedi.') : '',
    researchError ? phrase('Could not calculate this sample.', 'Bu örneklem hesaplanamadı.') : '',
    !report ? phrase('Settings are frozen when you run the test. No files are uploaded.', 'Testi başlatınca ayarlar sabitlenir. Dosyalar yüklenmez.') :
      [report.source.symbol, report.source.broker || report.source.provider, setupName(report.settings.mode), report.ruleVersion,
        report.settings.horizon + phrase(' candle window', ' mumluk pencere'), reviewCostSummary(report.settings.cost),
        report.createdAt].join(' · ')].filter(Boolean).join(' ');
  const renderedLanguage = String(language) + '|' + (report?.createdAt || '');
  if (target.dataset.researchRendered === renderedLanguage) return;
  target.dataset.researchRendered = renderedLanguage;
  target.replaceChildren();
  if (report) renderResearchReport(target, report);
  if(researchSaved?.comparison)renderWorkshopPair(target,researchSaved.comparison,{phrase,setupName,element:researchElement,time:timeLabel,format});
}

function imageBounds(width, height) {
  return scanViewportBounds(width, height, capture.naturalWidth, capture.naturalHeight, screenshotViewport);
}

function currentScenarioPlot() {
  return safeScenarioPlot(focusArea, imageCandles, effectivePriceScale());
}

function scenarioImagePrice(vertical, plot) {
  return scenarioLevelIsVisible(plot, vertical) ? scalePrice(vertical) : null;
}

function refreshScanViewport() {
  updateScanViewport({
    visible: view === 'image' && !capture.hidden, mode: imageDisplayMode, zoom: screenshotViewport.zoom,
    hasCrop: Boolean(focusArea), busy: uploadState === 'reading' || scanPending,
    axisBusy: axisState === 'reading', selecting: byId('focus').getAttribute('aria-pressed') === 'true',
  }, phrase);
}

function syncCaptureBounds([left, top, width, height]) {
  for (const [property, value] of Object.entries({ left, top, width, height })) {
    const next = value + 'px';
    if (capture.style[property] !== next) capture.style[property] = next;
  }
  const initialized = capture.naturalWidth + ' / ' + capture.naturalHeight;
  if (stage.style.getPropertyValue('--scan-ratio') !== initialized) stage.style.setProperty('--scan-ratio', initialized);
  stage.classList.toggle('scan-zoomed', screenshotViewport.zoom > 1);
}

function changeScreenshotViewport(command) {
  screenshotViewport = stepScanViewport(screenshotViewport, command, [chart.clientWidth, chart.clientHeight],
    [capture.naturalWidth, capture.naturalHeight]);
  refreshScanViewport();
  draw();
}

function chooseScreenshotLayer(mode) {
  if (!scanModes.includes(mode)) return;
  imageDisplayMode = mode;
  keyboardImagePoint = null;
  inspectingImage = mode === 'detected';
  if (inspectingImage) {
    evidenceVisible = true;
    byId('evidence').setAttribute('aria-pressed', 'true');
  }
  resetTrace();
  if (view === 'image') showPhase(imageMarks.length ? 'ready' : 'unclear', 1);
  renderScreenshotReview();
  renderImageScenarios();
  draw();
}

function effectivePriceScale() {
  const upper = byId('upper-price').valueAsNumber;
  const lower = byId('lower-price').valueAsNumber;
  if (priceAnchors.length === 2 && upper > lower) {
    const [top, bottom] = priceAnchors;
    return { upper, lower, top, bottom };
  }
  return automaticAxis;
}

function scalePrice(vertical) {
  const scale = effectivePriceScale();
  if (!scale) return null;
  const { upper, lower, top, bottom } = scale;
  if (vertical < top || vertical > bottom) return null;
  return upper - (upper - lower) * ((vertical - top) / (bottom - top));
}

function scaledLabel(label, vertical) {
  const price = scalePrice(vertical);
  return price === null ? label : label + ' · ' + format(price);
}

function appendImageLevel(list, index, text) {
  const row = document.createElement('div');
  row.append(Object.assign(document.createElement('dt'), { textContent: imageLevelNames[index][language] }),
    Object.assign(document.createElement('dd'), { textContent: text }));
  list.append(row);
}

function renderMarketBrief(info) {
  const panel = byId('market-brief');
  panel.hidden = view !== 'bars' || state !== 'ready' || !bars.length ||
    matchingTradePlan(frozenTradePlan,{symbol:currentSymbol()[0],interval:loadedInterval,source,view,replay:replayEnd!==null});
  if (panel.hidden) return;
  const historical = chartOffset !== 0 || replayEnd !== null || source === 'CSV';
  const live = !historical && autoFollow && navigator.onLine !== false &&
    !feedWarning && liveCandidateContext().kind === 'ready';
  const hasSetup = live && Boolean(info?.setup) && !tracked;
  const direction = info?.direction > 0 ? 'up' : 'down';
  const confirmation = hasSetup ? scenarioIndicatorStatus(spiderDecision,direction) : 'untested';
  panel.dataset.state = hasSetup && confirmation === 'aligned' ? direction : 'waiting';
  const status = historical ? phrase('Historical view', 'Geçmiş görünüm') :
    tracked ? phrase('Watching saved scenario', 'Kayıtlı senaryo izleniyor') :
    !live ? phrase('No current trigger', 'Güncel tetik yok') :
    hasSetup ? (direction === 'up' ? phrase('Upside scenario', 'Yükseliş senaryosu') :
      phrase('Downside scenario', 'Düşüş senaryosu')) + (confirmation==='aligned' ?
        phrase(' · trigger pending', ' · tetik bekleniyor') : '') : phrase('Wait', 'Bekle');
  byId('market-brief-title').textContent = status;
  byId('market-brief-model').textContent = [replayEnd !== null ? phrase('Replay', 'Mum tekrarı') : '', setupName(setupMode())].filter(Boolean).join(' · ');
  byId('market-brief-reason').textContent = chartOffset ?
    phrase('Return to the latest visible candle to see its scenario.', 'Senaryoyu görmek için son görünen muma dön.') :
    historical ? phrase('Historical candles only. No current trigger in this view.', 'Yalnız geçmiş mumlar. Bu görünümde güncel tetik yok.') :
    tracked ? phrase('Open analysis to see the tracked entry, invalidation and target.', 'İzlenen giriş, geçersizlik ve hedef için analizi aç.') :
    !live ? phrase('A current trigger needs recent closed candles in the live view.', 'Güncel tetik için canlı görünümde güncel kapanmış mumlar gerekir.') :
    [scenarioReason(info), confirmation==='conflict' ?
      phrase('Indicators disagree; the scenario levels remain visible for comparison.', 'Göstergeler çelişiyor; senaryo seviyeleri karşılaştırma için görünür.') :
      confirmation==='aligned'?phrase('SMA and ICT agree; a closed-candle trigger is still required.',
        'SMA ve ICT aynı yönde; kapanmış mum tetiği hâlâ aranır.') : hasSetup ?
      phrase('Indicator confirmation is not established; the scenario is still shown.', 'Gösterge teyidi yok; senaryo yine gösterilir.') : ''].filter(Boolean).join(' ');
  byId('market-brief-levels').hidden = !hasSetup;
  const evidenceButton=byId('inspect-live-evidence');
  if(evidenceButton){
    const enabled=Boolean(!tracked&&live&&currentChartCandidates().length);
    evidenceButton.hidden=!enabled;
    evidenceButton.textContent=phrase('Compare directions and trigger regions','Yönleri ve tetik bölgelerini kıyasla');
  }
  if (!hasSetup) return;
  byId('market-brief-trigger-label').textContent = info.mode === 'pullback' ? phrase('Retest', 'Geri çekilme') : phrase('Trigger', 'Tetik');
  byId('market-brief-trigger').textContent = priceText(info.entry);
  byId('market-brief-stop').textContent = '—';
  byId('market-brief-target').textContent = '—';
  for(const id of ['market-brief-stop','market-brief-target']){
    const item=byId(id);
    item.hidden=true;
    if(item.parentElement!==byId('market-brief-levels'))item.parentElement.hidden=true;
  }
}

function renderImageNextStep() {
  const button = byId('image-next-step');
  const scale = effectivePriceScale();
  const searching = axisState === 'reading' && (!scale || scale === automaticAxis);
  byId('image-scale-summary').textContent = searching ? phrase('Reading scale', 'Ölçek okunuyor') :
    scale ? priceAnchors.length === 2 && scale !== automaticAxis ? phrase('Manual scale', 'Elle ayarlanan ölçek') :
      automaticAxis.count + phrase(' scale labels', ' fiyat etiketi') : phrase('Scale unclear', 'Ölçek belirsiz');
  button.dataset.action = !imageScenarios ? 'crop' : !scale && !searching ? 'calibrate' : 'review';
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  button.textContent = button.dataset.action === 'crop' ? selecting ? phrase('Cancel area selection', 'Alan seçimini iptal et') : phrase('Select chart area', 'Grafik alanını seç') :
    button.dataset.action === 'calibrate' ? phrase('Set price scale', 'Fiyat ölçeğini ayarla') :
      searching&&!scale?phrase('View visual scenario','Görsel senaryoyu incele'):
        phrase('View scenarios', 'Senaryoları gör');
  button.disabled = scanPending || uploadState==='reading';
  button.setAttribute('aria-controls', 'stage');
  button.setAttribute('aria-describedby', 'image-scale-summary');
  button.removeAttribute('aria-haspopup');
}

function renderImageScenarios() {
  renderScreenshotReview();
  const panel = byId('image-scenarios');
  panel.hidden = view !== 'image';
  if (panel.hidden) return;
  const summary = byId('image-quick-reading');
  const levelsQuick = byId('image-quick-levels');
  const plot = currentScenarioPlot();
  const scale = effectivePriceScale();
  const awaitingScale = axisState === 'reading' && (!scale || scale === automaticAxis);
  levelsQuick.replaceChildren();
  if (awaitingScale) {
    summary.textContent = imageScenarios?phrase('Visual scenario ready. The price scale is still being checked.',
      'Görsel senaryo hazır. Fiyat ölçeği hâlâ kontrol ediliyor.'):
      phrase('Checking price scale…', 'Fiyat ölçeği kontrol ediliyor…');
  } else if (!imageScenarios) {
    summary.textContent = phrase('Candle structure unclear. Select just the candle area to rescan.',
      'Mum yapısı belirsiz. Yeniden taramak için yalnızca mumların olduğu alanı seç.');
  } else if (imageSide === 'wait') {
    summary.textContent = phrase('Wait for a close outside the marked band.', 'İşaretli bandın dışında mum kapanışı bekle.');
  } else {
    summary.textContent = imageSide === 'up' ?
      phrase('Upside scenario after a close above the band.', 'Bant üstü kapanışta yükseliş senaryosu.') :
      phrase('Downside scenario after a close below the band.', 'Bant altı kapanışta düşüş senaryosu.');
    const scenario = imageScenarios[imageSide].slice(0,1);
    scenario.forEach((vertical, index) => {
      const price = scenarioImagePrice(vertical, plot);
      if (price === null) return;
      appendImageLevel(levelsQuick, index, '≈ ' + format(price));
    });
    if (scenario.some(vertical => !scenarioLevelIsVisible(plot, vertical))) {
      summary.textContent += phrase(' Levels outside the chart or its price scale are hidden.',
        ' Grafik veya fiyat ölçeği dışındaki seviyeler gizlendi.');
    } else if (!levelsQuick.childElementCount) {
      summary.textContent += phrase(' Set the price scale to see approximate prices.',
        ' Yaklaşık fiyatları görmek için fiyat ölçeğini ayarla.');
    }
  }
  if(imageScenarios&&!awaitingScale)summary.textContent+=phrase(' Screenshot levels are only triggers. For Entry / TP / SL, open the current market chart.',
    ' Görsel yalnız tetik seviyesini gösterir. Entry / TP / SL için güncel piyasa grafiğini aç.');
  const regionPrice=scenarioImagePrice(imageScenarios?.[imageSide]?.[0],plot);
  byId('scan-orbit-target').textContent = regionPrice===null?phrase('Scan complete','Tarama tamamlandı'):
    phrase('Watch region','İzleme bölgesi')+' ≈ '+format(regionPrice);
  ensureImageMarketHandoff();
  const controls = byId('image-scenario-controls');
  const evidence = byId('image-evidence-summary');
  const note = byId('image-scenario-note');
  const levels = byId('image-scenario-levels');
  const structure = byId('image-structure-reading');
  const quality = byId('image-quality');
  quality.textContent = imageStructure?.hasWickCoverage ? phrase('Candle geometry looks consistent', 'Mum geometrisi tutarlı') : imageStructure ? phrase('Bodies found · wicks limited', 'Gövdeler okundu · fitiller sınırlı') :
    phrase('Limited candle evidence', 'Mum izleri yetersiz');
  renderImageNextStep();
  structure.textContent = imageStructure ?
    imageStructure.bodies + phrase(' bodies · ', ' gövde · ') + imageStructure.wicks + phrase(' wicks · rightmost candle excluded from structure',
      ' fitil · sağdaki son mum yapı hesabına dahil edilmedi') : '';
  controls.hidden = !imageScenarios;
  levels.replaceChildren();
  if (!imageScenarios) {
    evidence.textContent = imageEvidence.length + phrase(' candle traces', ' mum izi');
    note.textContent = phrase('Wait for clearer evidence. Crop to the candle area with Select area, and keep the price axis visible in the original image.',
      'Daha net veri bekle. Alan seç ile mum bölgesine odaklan. Asıl görselde fiyat ekseni görünür kalsın.');
    return;
  }
  const { strongEvidence, count } = imageScenarios;
  const bias = byId('image-palette').value !== 'mono' && imageScenarios.bias === imageStructure.bias ? imageStructure.bias : 'wait';
  const reading = bias === 'up' ? phrase('Leaning up', 'Yukarı yön ağır basıyor') :
    bias === 'down' ? phrase('Leaning down', 'Aşağı yön ağır basıyor') : phrase('Direction unclear', 'Yön belirsiz');
  evidence.textContent = reading + ' · ' + count + phrase(' traces · ', ' iz · ') +
    (strongEvidence && imageStructure.hasWickCoverage ? phrase('clearer scan', 'daha net tarama') : phrase('limited scan', 'sınırlı tarama'));
  controls.querySelectorAll('button').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.imageSide === imageSide)));
  if (imageSide === 'wait') {
    note.textContent = phrase('Wait for a confirmed candle close outside the marked band. Change direction above to preview the levels.',
      'Mumun işaretli bandın dışında kapanmasını bekle. Seviyeleri görmek için yukarıdan yönü seç.');
    return;
  }
  const scenario = imageScenarios[imageSide].slice(0,1);
  const condition = imageSide === 'up' ? phrase('If a candle closes above the band', 'Mum bandın üstünde kapanırsa') :
    phrase('If a candle closes below the band', 'Mum bandın altında kapanırsa');
  const calibrated = Boolean(effectivePriceScale());
  note.textContent = condition + ' · ' + (calibrated ? phrase('estimated prices', 'yaklaşık fiyatlar') :
    phrase('set the price scale to see prices', 'fiyatları görmek için ölçeği ayarla'));
  scenario.forEach((vertical, index) => {
    const visible = scenarioLevelIsVisible(plot, vertical);
    const price = scenarioImagePrice(vertical, plot);
    const value = !visible ? phrase('Outside chart or scale · not drawn', 'Grafik veya ölçek dışında · çizilmedi') :
      price !== null ? '≈ ' + format(price) : phrase('Visual only · no price', 'Yalnızca görsel işaret · fiyat yok');
    appendImageLevel(levels, index, value);
  });
}

function calibrationStatus(updateScenarios = true) {
  const active = byId('calibrate').getAttribute('aria-pressed') === 'true';
  const status = byId('calibration-status');
  if (priceAnchors.length === 2 && byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber) {
    status.textContent = phrase('Linear scale applied between the anchors', 'İki işaret arasına doğrusal fiyat ölçeği uygulandı');
  } else if (active) {
    status.textContent = priceAnchors.length ? phrase('Click the lower price tick', 'Alt fiyat çizgisine tıkla') :
      phrase('Click the upper price tick first', 'Önce üst fiyat çizgisine tıkla');
  } else {
    status.textContent = phrase('Enter both prices, with the upper price greater than the lower.', 'İki fiyatı gir. Üst fiyat alt fiyattan yüksek olmalı.');
  }
  if (updateScenarios) renderImageScenarios();
}

function resetCalibration() {
  clearImageMatch();
  priceAnchors = [];
  byId('calibrate').setAttribute('aria-pressed', 'false');
  byId('price-calibration').hidden = true;
  byId('upper-price').value = '';
  byId('lower-price').value = '';
}

function imageMatchScope() {
  return imageIdentityScope(screenshotMarket, byId('image-match-symbol').value, byId('image-match-interval').value);
}

function selectedImageMarket() {
  const {symbol,interval}=imageMatchScope();
  const instrument=instrumentsByName.get(symbol);
  return view==='image'&&instrument&&Array.from(byId('lens').options).some(option=>option.value===interval)?
    {instrument,interval}:null;
}

function updateImageMarketAction() {
  const selection=selectedImageMarket();
  const panel=byId('image-identity'),open=byId('open-image-market');
  const {symbol,interval}=imageMatchScope();
  panel.hidden=view!=='image'||(!symbol&&!interval&&!screenshotMarket);
  open.hidden=!selection;
  open.disabled=uploadState==='reading'||scanPending;
  if(panel.hidden)return;
  const manual=Boolean(byId('image-match-symbol').value||byId('image-match-interval').value);
  byId('image-identity-label').textContent=[manual?phrase('Selected chart scope','Seçili grafik bilgisi'):
    phrase('Read from image','Görselden okundu'),symbol||phrase('Choose a symbol','Sembol seç'),
    interval?interval+phrase(' min',' dk'):phrase('Choose a timeframe','Zaman dilimini seç')].filter(Boolean).join(' · ');
  open.textContent=phrase('Open selected market chart','Seçili piyasa grafiğini aç');
}

function openSelectedImageMarket() {
  if(uploadState==='reading'||scanPending)return;
  const selection=selectedImageMarket();
  if(!selection)return;
  byId('lens').value=selection.interval;
  // loadMarket switches views and releases the image in the selected market context.
  selectInstrument(selection.instrument);
}

function drawImageMatch() {
  const review = byId('image-match-review');
  if (review.hidden || !review.open || imageMatch?.state !== 'match') return;
  const { candles, observed, market } = imageMatch;
  const price = value => priceText(value, market);
  const slider = byId('image-match-position');
  const index = Number(slider.value);
  const [time, , , , close] = candles[index];
  const estimated = observed[index][3];
  const selectedTime=timeLabel(time);
  byId('image-match-candle').textContent = selectedTime;
  slider.setAttribute('aria-valuetext', selectedTime);
  byId('image-match-actual').textContent = price(close);
  byId('image-match-observed').textContent = '≈ ' + price(estimated);
  byId('image-match-delta').textContent = (estimated > close ? '+' : '') + priceText(estimated - close, market, close);

  const canvas = byId('image-match-chart');
  const { context, width, height } = surface(canvas);
  if (width < 90 || height < 80) return;

  const closes = observed.map(candle => candle[3]);
  const top = Math.max(...candles.map(candle => candle[2]), ...closes);
  const bottom = Math.min(...candles.map(candle => candle[3]), ...closes);
  const y = price => 10 + (top - price) / (top - bottom || 1) * (height - 30);
  const ticks = [top, (top + bottom) / 2, bottom];
  context.font = '11px system-ui';
  const plotEnd = width - 9 - Math.max(...ticks.map(tick => context.measureText(price(tick)).width));
  const step = (plotEnd - 10) / candles.length;
  const x = index => 10 + (index + .5) * step;
  context.fillStyle = '#222e48';
  context.fillRect(x(index) - step * .5, 0, step, height - 17);
  for (const value of ticks) {
    context.fillStyle = '#28354d';
    context.fillRect(10, y(value), plotEnd - 10, 1);
    context.fillStyle = '#bac4e0';
    context.fillText(price(value), plotEnd + 3, y(value) + 4);
  }
  candles.forEach(([, open, high, low, end], offset) => {
    const center = x(offset);
    context.fillStyle = end >= open ? '#7bdbb8' : '#fa91a5';
    context.fillRect(center - .5, y(high), 1, Math.max(1, y(low) - y(high)));
    context.fillRect(center - step * .22, y(Math.max(open, end)), step * .44, Math.max(1, Math.abs(y(end) - y(open))));
  });

  context.strokeStyle = '#d5bdff';
  context.beginPath();
  closes.forEach((value, offset) => offset ? context.lineTo(x(offset), y(value)) : context.moveTo(x(offset), y(value)));
  context.stroke();
  context.fillStyle = '#eedbff';
  context.beginPath();
  context.arc(x(index), y(estimated), 3, 0, Math.PI * 2);
  context.fill();
  context.font = '11px system-ui';
  const stamp = time => axisTime[language].format(time * 1000);
  const first=stamp(candles[0][0]),last=stamp(candles.at(-1)[0]);
  const pad=10, gap=8, bottomLabel=height-4;
  const firstWidth=context.measureText(first).width,lastWidth=context.measureText(last).width;
  if(firstWidth+lastWidth+gap<=width-pad*2){
    context.fillText(first,pad,bottomLabel);
    context.fillText(last,width-pad-lastWidth,bottomLabel);
  }else{
    const selected=stamp(time), w=context.measureText(selected).width;
    if(w<=width-pad*2)context.fillText(selected,(width-w)/2,bottomLabel);
  }
}

function renderImageMatch() {
  renderScreenshotReview();
  updateMatchAudit(importUI, imageMatch, phrase, timeLabel);
  const button = byId('match-image');
  const status = byId('image-match-status');
  const { symbol, interval } = imageMatchScope();
  const screenshotBroker = byId('broker-image-name').value.trim();
  byId('image-match-context').textContent = (symbol || phrase('Choose a symbol', 'Sembol seç')) + ' · ' + (interval ? interval + phrase('m', ' dk') : phrase('Choose a matching timeframe', 'Eşleşen zaman dilimini seç')) + (screenshotBroker ? ' · ' + screenshotBroker : '');
  const review = byId('image-match-review');
  review.hidden = imageMatch?.state !== 'match';
  if (review.hidden) review.open = false;
  button.disabled = axisState === 'reading' || imageMatch?.state === 'searching';
  if (!imageMatch) {
    status.textContent = '';
    return;
  }
  const messages = {
    searching: phrase('Comparing candles…', 'Mumlar karşılaştırılıyor…'),
    missingSymbol: phrase('Choose the screenshot symbol before matching.', 'Geçmişle karşılaştırmadan önce görselin sembolünü seç.'),
    missingTimeframe: phrase('Choose the screenshot timeframe in Symbol and timeframe before matching.', 'Eşleştirmeden önce Sembol ve zaman dilimi bölümünde görselin aralığını seç.'),
    timeframe: phrase('Supported matching intervals: 1m from a CSV archive, 5m, 1h and 4h.', 'Desteklenen eşleşmeler: CSV arşivinden 1 dk; ayrıca 5 dk, 1 sa ve 4 sa.'),
    monochrome: phrase('Monochrome mode reads candle shapes. To compare OHLC, upload a chart with different colors for rising and falling candles.',
      'Tek renk modu mum şekillerini okur. OHLC eşleştirmesi için yükselen ve düşen mum renkleri farklı bir grafik yükle.'),
    insufficient: phrase('Matching needs 17 visible consecutive bodies and a readable scale. The last visible candle is excluded.',
      'Eşleştirme için en az 17 ardışık görünür mum ve okunabilir eksen gerekiyor. Son görünen mum hesaba katılmaz.'),
    'no-data': phrase('No candle series available for this market and timeframe.',
      'Bu sembol ve zaman dilimi için kullanılabilir mum verisi yok.'),
    'match-error': imageMatch.timedOut?
      phrase('History search took too long. Your image is kept; try again.', 'Geçmiş araması çok uzun sürdü. Görsel korundu; tekrar dene.'):
      phrase('History search could not finish. Your image is kept; try again.', 'Geçmiş araması tamamlanamadı. Görsel korundu; tekrar dene.'),
    none: phrase('No reliable match in the available candles.', 'Kullanılabilir veride güvenilir eşleşme bulunamadı.'),
    ambiguous: phrase('Several dates fit. The screenshot date remains uncertain.',
      'Birden fazla tarih uyuyor. Görselin tarihi belirsiz.'),
    'context-conflict': phrase('Earlier candles did not agree. No date was selected.', 'Önceki mumlar uyuşmadı. Görsele tarih atanmadı.'),
  };
  status.textContent = imageMatch.state === 'match' ?
    (imageMatch.provenance === 'same-source' ?
      phrase('Likely match · user-labeled broker archive', 'Olası eşleşme · aracı kurum adı kullanıcı beyanı') :
      phrase('Similar only · source not confirmed', 'Yalnızca benzer · kaynak doğrulanmadı')) + ' · ' + imageMatch.market + ' · ' + imageMatch.interval +
      phrase('m', ' dk') + ' · ' + timeLabel(imageMatch.start) + ' → ' + timeLabel(imageMatch.end) + ' · ' +
      imageMatch.count + phrase(' candles · ', ' mum · ') +
      (imageMatch.label === 'archive' ? phrase('archive', 'arşiv') : imageMatch.label) +
      (imageMatch.contextCheck==='consistent' ? ' · ' + imageMatch.contextCount + phrase(' earlier candles also consistent', ' önceki mum da tutarlı') :
        phrase(' · only one window checked',' · yalnızca tek pencere denendi')) +
      phrase(' · screenshot date not verified',' · görsel tarihi doğrulanmadı') :
    (imageMatch.state==='insufficient'?scanMatchLimitCopy(imageMatch.reason,phrase):'') || (messages[imageMatch.state] ?? '');
  if (!['match','match-error'].includes(imageMatch.state) && imageMatch.coverage?.length) {
    const range=imageMatch.coverage.map(({label,start,end})=>label+' '+dateOnly(start)+' → '+dateOnly(end)).join(' · ');
    status.textContent+=' '+phrase('Data ranges checked (UTC): ', 'Bakılan veri aralıkları (UTC): ')+range+'.';
  }
  if(imageMatch.archiveIssue&&imageMatch.state!=='match-error'){
    status.textContent+=' · '+phrase('Local archive could not be checked; only available sources were compared.',
      'Yerel arşiv kontrol edilemedi; yalnızca erişilebilen kaynaklar karşılaştırıldı.');
  }
  drawImageMatch();
}

function clearImageMatch() {
  imageMatchRequest?.abort();
  imageMatchRequest=null;
  imageMatch = null;
  if (view === 'image') renderImageMatch();
}

async function compareImageWithHistory() {
  if (view !== 'image' || scanPending || uploadState === 'reading') return;
  const { symbol: market, interval } = imageMatchScope();
  if (!market || !interval) {
    const identity=imageIdentityEvidence(screenshotMarket,byId('image-match-symbol').value,byId('image-match-interval').value);
    imageMatch={state:!market?'missingSymbol':identity.timeframeReading==='unsupported'?'timeframe':'missingTimeframe'};
    byId('image-match-scope').open = true;
    renderImageMatch();
    return;
  }
  const scale=effectivePriceScale();
  const evidence=scale ? readImageEvidence(imageCandles,scalePrice) : {anchor:[],context:[],reason:'no-scale'};
  const data=evidence.anchor;
  if (byId('image-palette').value === 'mono') {
    imageMatch = { state: 'monochrome' };
    renderImageMatch();
    return;
  }
  if (!data.length || !imageStructure) {
    imageMatch = { state: 'insufficient', reason:evidence.reason??'weak-structure' };
    renderImageMatch();
    return;
  }
  const broker = byId('broker-image-name').value.trim();
  const key = brokerArchiveKey(market, interval, broker);
  const job = { state: 'searching' };
  imageMatchRequest?.abort();
  const controller=imageMatchRequest=new AbortController();
  imageMatch = job;
  renderImageMatch();
  const instrument = instrumentsByName.get(market);
  const selected = market === currentSymbol()[0] && interval === loadedInterval && state === 'ready' && source !== 'CSV';
  const fresh = !isLiveInterval(interval) ? null : selected ? Promise.resolve({ source, series: bars }) : instrument ?
    withinRequestBudget([controller.signal,marketRequest.signal],8000,active=>fetchBars(markets[instrument.group].symbols[instrument.symbol],interval,active)).catch(() => null) : null;
  let archiveIssue=null;
  const stored=archives.get(key)?.series??withinRequestBudget([controller.signal],12000,()=>loadArchive(key)).catch(error=>{
    if(!controller.signal.aborted)archiveIssue=error?.name==='TimeoutError'?'timeout':'unavailable';
    return null;
  });
  const [history,feed]=await Promise.all([stored,fresh]);
  if (view !== 'image' || imageMatch !== job || controller.signal.aborted) return;
  const feeds = [];
  if (history?.length) feeds.push({ label: broker || 'archive', candles: history, sameSource: Boolean(broker) });
  if (broker && market === currentSymbol()[0] && interval === loadedInterval && source === 'CSV' &&
      normalizeBroker(chartBroker) === normalizeBroker(broker) && bars.length) {
    feeds.push({ label: broker, candles: bars, sameSource: true });
  }
  if (feed?.series.length) feeds.push({ label: feed.source, candles: feed.series, sameSource: false });
  if(!feeds.length&&archiveIssue){
    if(imageMatchRequest===controller)imageMatchRequest=null;
    imageMatch={state:'match-error',archiveIssue,timedOut:archiveIssue==='timeout'};
    renderImageMatch();
    return;
  }
  const seconds=Number(interval)*60;
  let candidate;
  try{candidate=await runScreenshotMatch(data,evidence,feeds,seconds,controller.signal);}
  catch(error){
    if(view!=='image'||imageMatch!==job||controller.signal.aborted)return;
    candidate={state:'match-error',timedOut:error.message==='match-timeout'};
  }finally{
    if(imageMatchRequest===controller)imageMatchRequest=null;
  }
  if(view!=='image'||imageMatch!==job||controller.signal.aborted)return;
  const coverage=feeds.filter(({candles})=>candles.length>=16&&
    Number.isFinite(candles[0]?.[0])&&Number.isFinite(candles.at(-1)?.[0])).map(({label,candles})=>({
      label,start:candles[0][0],end:candles.at(-1)[0],
    }));
  imageMatch={...candidate,market,interval,coverage,archiveIssue,olderAnchor:evidence.olderAnchor,observed:candidate.state==='match'?data:[]};
  byId('image-match-position').value = String(data.length - 1);
  renderImageMatch();
}

function renderMacroSymbol() {
  macroContext?.setSymbol(view==='image' ? (byId('image-match-symbol').value || screenshotMarket?.instrument?.name || '') : currentSymbol()[0]);
}

function renderAxisStatus() {
  renderMacroSymbol();
  byId('read-axis').disabled = axisState === 'reading';
  renderImageMatch();
  const messages = {
    reading: phrase('Reading price ticks…', 'Fiyat etiketleri okunuyor…'),
    ready: automaticAxis?.count + phrase(' consistent ticks · estimated prices between them',
      ' tutarlı fiyat etiketi · yaklaşık fiyat') + (automaticAxis?.side === 'left' ? phrase(' · left scale', ' · sol eksen') : phrase(' · right scale', ' · sağ eksen')),
    retained: phrase('Refresh failed. Keeping the scale previously read from this image.',
      'Yeniden okuma başarısız; bu görselden daha önce okunan ölçek korunuyor.'),
    unclear: phrase('Price scale unclear. Keep it visible in the original image or mark two ticks manually.', 'Fiyat ölçeği belirsiz. Orijinal görselde eksen görünsün veya iki fiyat çizgisini elle işaretle.'),
    timeout: phrase('Price scale reading timed out. Retry or mark two price ticks manually.',
      'Fiyat ölçeğini okuma zaman aşımına uğradı. Tekrar dene veya iki fiyat çizgisini elle işaretle.'),
    assets: phrase('Automatic text recognition could not start. Check the connection or mark two ticks manually.',
      'Otomatik yazı okuma başlatılamadı. Bağlantıyı kontrol et veya iki fiyat çizgisini elle işaretle.'),
    error: phrase('Axis recognition unavailable. Manual calibration is available.', 'Otomatik eksen okuma kullanılamıyor. Elle ölçek ayarlayabilirsin.'),
  };
  byId('axis-status').textContent = axisState==='unclear'&&axisReason==='conflicting-scales'?
    phrase('Price scales disagree. Select the scale of the chart or mark two ticks manually.',
      'Fiyat ölçekleri uyuşmuyor. Grafiğine ait ekseni seç veya iki fiyat çizgisini elle işaretle.'):
    (messages[axisState] || '');
  if (view === 'image') renderSpiderDecision();
  const bodies = imageCandles.filter(Boolean);
  const wicks = bodies.filter(({ upper, lower, bodyTop, bodyBottom }) => upper < bodyTop || lower > bodyBottom).length;
  byId('screenshot-traces').textContent = imageEvidence.length ?
    bodies.length + phrase(' body traces', ' gövde izi') + ' · ' + wicks + phrase(' wick traces', ' fitil izi') : '';
}

async function readScreenshotAxis() {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading') return;
  const selected = imageUrl;
  const axisPreference = byId('image-axis-side').value;
  if (imageAxisRequest?.preference === axisPreference) return;
  // Changing sides replaces the in-flight read; retrying the same side does not.
  imageAxisRequest?.abort();
  const job = Object.assign(new AbortController(),{preference:axisPreference});
  imageAxisRequest = job;
  // Preserve earlier estimates only for the same image and same axis choice.
  const retained=automaticAxis?.preference===axisPreference?automaticAxis:null;
  if(!retained){clearImageMatch();automaticAxis=null;}
  axisReason = null;
  axisState = 'reading';
  renderAxisStatus();
  renderImageScenarios();
  const deadline = ocrCancellation(job.signal,imageAxisTimeoutMs);
  try {
    const signal = deadline.signal;
    const { axis, heading, axisReason: reason } = await detectImageAxis(capture, axisPreference, undefined, signal);
    if (selected !== imageUrl || view !== 'image' || imageAxisRequest !== job) return;
    clearImageMatch();
    automaticAxis = axis?{...axis,preference:axisPreference}:null;
    axisReason = reason;
    screenshotMarket = readImageIdentity(heading, instruments);
    axisState = axis ? 'ready' : 'unclear';
  } catch (error) {
    if (selected !== imageUrl || view !== 'image' || imageAxisRequest !== job) return;
    axisState = retained ? 'retained' : deadline.timedOut ? 'timeout' : error?.code==='ocr-assets-unavailable' ? 'assets' : 'error';
    if(!retained)axisReason=axisState;
  } finally {
    deadline.dispose();
    if (imageAxisRequest === job) imageAxisRequest = null;
  }
  renderAxisStatus();
  renderImageScenarios();
  draw();
}

let analysis = null;
let spiderDecision = null;
let frozenTradePlan = null;
let frozenReport=null, latestFrozenRead=null, latestAdaptiveRead=null;
let levelStorage=null;
try{levelStorage=localStorage;}catch{}
let chartLevelMode=readChartLevelMode(levelStorage),adaptiveSearchKind=null,adaptiveCoverage=null;
function displayedChartExpiry(plan,decision){
  if(!decision?.levels||!plan)return null;
  if(decision.levels.management)return plan.closedAt+Number(plan.interval)*60*plan.horizon;
  return decision.kind==='adaptive'?latestAdaptiveRead?.obs?.expiry:confirmedEntryExpiresAt(plan,latestFrozenRead?.read);
}
function displayedChartLevels(plan){
  const decision=chartLevelDisplay(currentChartLevelMode(),frozenChartDecision(plan),latestAdaptiveRead?.plan===plan?latestAdaptiveRead.obs:null,plan,adaptiveSearchKind,adaptiveCoverage);
  if(decision.levels){
    const expiry=displayedChartExpiry(plan,decision);
    if(!Number.isFinite(expiry)||Date.now()/1000>=expiry)return {...decision,reason:decision.kind==='adaptive'?decision.reason:'window',
      decisionReason:'window',trigger:null,levels:null};
  }
  return decision;
}
let chartLevelOrigin=null;
function currentChartLevelMode(){
  return chartLevelOrigin && chartLevelOrigin.plan===frozenTradePlan?chartLevelOrigin.mode:chartLevelMode;
}
function liveCandidateContext(){
  const scope=describeTradeFeedContext({bars:bars.slice(-24),source,interval:loadedInterval,online:navigator.onLine,
    replay:replayEnd!==null,providerState:visibleBiquoteMarketStatus(liveState)},phrase);
  return scope;
}
function frozenChartDecision(plan){
  const matching=matchingTradePlan(plan,{symbol:currentSymbol()[0],interval:loadedInterval,source,view,replay:replayEnd!==null});
  return chartEntryStatus({plan,matching,read:latestFrozenRead?.plan===plan?latestFrozenRead.read:null,
    report:frozenReport?.plan===plan?frozenReport.report:null,cost:historicalSettings().total,
    hasBars:Boolean(bars.length),view,isReplay:replayEnd!==null||source==='CSV',offset:chartOffset,
    state,online:navigator.onLine!==false,follow:autoFollow,feedReady:!feedWarning&&liveCandidateContext().kind==='ready'});
}
function eligibleFrozenLevels(plan){return frozenChartDecision(plan).levels;}
const frozenKey=plan=>plan?[plan.symbol,plan.source,plan.interval,plan.mode,plan.direction,plan.closedAt].join('|'):'';
let autoPin=false, frozenAutoMode='', dismissedConfirmation='',explicitChartModeScope='';
const chartModeScope=()=>[currentSymbol()[0],loadedInterval].join('|');
let adaptiveHourly=null;
function adaptiveContextInput(context,now){
  if(!supportsNativeAdaptive(context)||context.replay||context.panned||context.feedPaused||context.view!=='bars'||
    context.state!=='ready'||currentChartLevelMode()!=='adaptive')return context;
  const key=[request,context.symbol,context.interval,Math.floor(now/3600)].join('|');
  return adaptiveHourly?.key===key&&adaptiveHourly.data&&now-adaptiveHourly.fetchedAt<300?
    {...context,nativeAdaptive:adaptiveHourly.data}:context;
}
function requestAdaptiveHourly(context,now){
  const nativeInterval=nativeAdaptiveInterval(context);
  if(!nativeInterval||document.hidden||navigator.onLine===false)return;
  const [symbol]=currentSymbol();
  const selected=request;
  const key=[selected,symbol,context.interval,Math.floor(now/3600)].join('|');
  if(adaptiveHourly?.key===key&&(adaptiveHourly.pending||now-adaptiveHourly.fetchedAt<300))return;
  const slot=adaptiveHourly={key,pending:true,fetchedAt:now};
  const {signal}=marketRequest;
  const instrument=currentSymbol();
  void withinRequestBudget([signal],9000,active=>fetchBars(instrument,nativeInterval,active)).then(data=>{
    if(adaptiveHourly!==slot||request!==selected||signal.aborted||data.source!==context.source)return;
    slot.data={symbol,source:data.source,interval:nativeInterval,series:data.series};
    if(currentChartLevelMode()==='adaptive'&&view==='bars'&&state==='ready'&&!chartOffset&&replayEnd===null)render();
  }).catch(()=>{}).finally(()=>{
    slot.pending=false;
    slot.fetchedAt=Date.now()/1000;
  });
}
function automaticChartReady(){
  return view==='bars'&&!chartOffset&&replayEnd===null&&state==='ready'&&!tracked&&autoFollow&&!feedWarning&&
    navigator.onLine!==false&&liveCandidateContext().kind==='ready';
}
function recentChartPlan(){
  adaptiveSearchKind=null;adaptiveCoverage=null;
  if(!automaticChartReady())return null;
  const now=Date.now()/1000,settings=historicalSettings(),symbol=currentSymbol()[0];
  const explicit=explicitChartModeScope===chartModeScope(),mode=setupMode();
  const activeMode=currentChartLevelMode();
  const scope={symbol,interval:loadedInterval,source,view,state};
  const omit=plan=>frozenKey(plan)===dismissedConfirmation;
  const incumbent=autoPin&&frozenTradePlan&&(!explicit||frozenTradePlan.mode===mode)&&
    frozenTradePlan.horizon===settings.horizon&&!omit(frozenTradePlan)?frozenTradePlan:null;
  if(activeMode==='adaptive'){
    const context=adaptiveContextInput(scope,now);
    if(incumbent&&frozenAutoMode==='adaptive'){
      const baseline=pinnedTradeView(incumbent,context,bars,{now});
      const trial=adaptiveObservation(incumbent,context,bars,{now,cost:settings.total,baseline});
      if(retainAdaptiveChartPlan(trial))return incumbent;
    }
    const result=inspectAdaptiveLiveSearch(bars,context,{now,cost:settings.total,horizon:settings.horizon,mode,explicit,
      incumbent:frozenAutoMode==='adaptive'?incumbent:null,omit});
    adaptiveSearchKind=result.diagnosis??result.kind;adaptiveCoverage=result.coverage??null;
    if(result.kind==='no-context'&&!context.nativeAdaptive)requestAdaptiveHourly(context,now);
    // A missing adaptive source is not replaced by a standard idea.
    return result.plan;
  }
  const options={mode,explicit,cost:settings.total,horizon:settings.horizon,now,omit};
  if(incumbent&&frozenAutoMode==='standard'&&retainStandardChartPlan(incumbent,bars,scope,options))return incumbent;
  const found=recentScanConfirmation({series:bars,source},{symbol,interval:loadedInterval,
    scanModes:Object.keys(setupLabels),horizon:settings.horizon,now});
  const confirmed=selectRecentChartPlan(found?.matches?.filter(({plan})=>!omit(plan)),mode,explicit);
  return confirmed??standardPendingChartPlan(bars,scope,options);
}
// A provider may correct OHLC without changing the candle timestamp.
function sameAutomaticPlan(next,previous){
  return Boolean(next&&previous&&frozenKey(next)===frozenKey(previous)&&
    ['entry','stop','target','atr','horizon','ruleVersion','pattern','minBody','minClearance'].every(key=>next[key]===previous[key]));
}
function syncRecentChartPlan(){
  if(frozenTradePlan&&!autoPin)return;
  // Keep the anchor through a transient pause. The chart's feed gate hides its lines.
  if(!automaticChartReady())return;
  const mode=currentChartLevelMode(),recent=recentChartPlan();
  if(recent&&frozenKey(recent)!==dismissedConfirmation){
    if(!sameAutomaticPlan(recent,frozenTradePlan)||frozenAutoMode!==mode){
      frozenTradePlan=recent;frozenReport=null;autoPin=true;frozenAutoMode=mode;
    }
  }else if(autoPin){
    frozenTradePlan=null;frozenReport=null;autoPin=false;frozenAutoMode='';
  }
}
function currentChartCandidates(){
  const data=bars.slice(-24);
  return Object.keys(setupLabels).map(mode=>scenarioFor(data,mode,{cadence:Number(loadedInterval)*60})).filter(option=>option?.setup);
}
let chartLevelNote=null,chartLevelToggle=null;
let chartDiagnosisDecision=null, chartDiagnosisMarket=null, updateChartDecision=null;
const chartDiagnosisKey=()=>[request,marketRevision,loadedInterval,currentChartLevelMode(),replayEnd,chartOffset].join('|');
function chartDecisionInput(){
  const readiness=view!=='bars'?'hidden':chartDiagnosisMarket?.kind??'loading';
  const feedKind=view==='bars'?liveCandidateContext().kind:null;
  const current=chartDiagnosisDecision?.key===chartDiagnosisKey()&&chartDiagnosisDecision.plan===frozenTradePlan?
    chartDiagnosisDecision:null;
  return {readiness,feedKind,decision:current?.decision,validUntil:current?.validUntil,now:Date.now()/1000,
    planMode:frozenTradePlan?.mode,issue:feedIssue,freshnessWarning:feedWarning};
}
function renderChartDecisionSummary(){
  if(!updateChartDecision)updateChartDecision=mountChartDecision(byId('chart-context'));
  const input=chartDecisionInput();
  updateChartDecision(input,phrase);
  if(chartQuestion)renderChartAnswer(input);
}
function chartLevelStatus(){
  if(!chartLevelNote){
    chartLevelNote=document.createElement('small');chartLevelNote.className='chart-level-note';
    chartLevelToggle=document.createElement('button');
    chartLevelToggle.type='button';chartLevelToggle.hidden=true;
    chartLevelToggle.addEventListener('click',()=>{
      chartLevelMode=currentChartLevelMode()==='adaptive'?'standard':'adaptive';
      chartLevelOrigin=null;
      saveChartLevelMode(levelStorage,chartLevelMode);
      syncRecentChartPlan();refreshFrozenTradePanel();renderScenarioComparison();draw();
    });
    (stage.closest?.('.workspace-plot')??stage).after(chartLevelNote,chartLevelToggle);
  }
  return chartLevelNote;
}
function renderChartLevelStatus(note){
  note.hidden=view!=='bars';
  chartLevelToggle.hidden=note.hidden||replayEnd!==null||source==='CSV';
  chartLevelToggle.textContent=currentChartLevelMode()==='adaptive'?
    phrase('Show standard levels','Standart seviyeleri göster'):phrase('Show adaptive levels','Uyarlamalı seviyeleri göster');
  if(note.hidden){chartDiagnosisDecision=null;renderChartDecisionSummary();return;}
  const decision=displayedChartLevels(frozenTradePlan);
  const plan=frozenTradePlan;
  const validUntil=displayedChartExpiry(plan,decision);
  chartDiagnosisDecision={key:chartDiagnosisKey(),plan,decision,validUntil};
  renderChartDecisionSummary();
  note.dataset.entryState=decision.reason;
  const text=decision.kind==='adaptive'?adaptiveDisplayMessage(decision,{phrase,price:priceText}):
    chartEntryLine(decision,frozenTradePlan,{phrase,price:priceText});
  if(note.textContent!==text)note.textContent=text;
}
function inspectCurrentScenario(){
  if(view!=='bars'||chartOffset||replayEnd!==null||state!=='ready'||liveCandidateContext().kind!=='ready')return;
  const already=recentChartPlan();
  if(already){frozenTradePlan=already;autoPin=false;spotlight='';enabled.add('levels');resetTrace();render();
    byId('market-brief')?.nextElementSibling?.scrollIntoView({block:'nearest',behavior:'instant'});return;}
  if(currentChartLevelMode()==='adaptive'){
    // Never pin a standard model when the adaptive decision refused it.
    // Existing manual or tracked plans are not changed by this action.
    if(autoPin){frozenTradePlan=null;frozenReport=null;autoPin=false;render();}
    const note=chartLevelStatus();
    renderChartLevelStatus(note);
    note.scrollIntoView({block:'nearest',behavior:'instant'});
    return;
  }
  const candidates=currentChartCandidates();
  const info=candidates.find(item=>item.mode===setupMode())??candidates[0];
  if(!info)return;
  const step=Number(loadedInterval)*60,closedAt=bars.at(-1)[0]+step;
  const plan=freezeTradePlan(currentSymbol()[0],loadedInterval,{...info,source,closedAt},historicalSettings().horizon);
  if(!plan)return;
  frozenTradePlan=plan;autoPin=false;spotlight='';enabled.add('levels');resetTrace();render();
  byId('market-brief')?.nextElementSibling?.scrollIntoView({block:'nearest',behavior:'instant'});
}
let imageHandoff=null;
function ensureImageMarketHandoff(){
  if(!imageHandoff){
    imageHandoff=document.createElement('button');imageHandoff.type='button';
    byId('image-quick-reading').after(imageHandoff);
    imageHandoff.addEventListener('click',()=>{
      const {symbol,interval}=imageMatchScope();
      const item=instrumentsByName.get(symbol);
      if(view!=='image'||!item||!['5','60','240'].includes(String(interval)))return;
      byId('lens').value=interval;
      selectInstrument(item);
    });
  }
  const {symbol,interval}=imageMatchScope();
  imageHandoff.hidden=!instrumentsByName.has(symbol)||!['5','60','240'].includes(String(interval));
  imageHandoff.textContent=phrase('Compare with the current public chart','Aynı sembolün güncel piyasa grafiğini aç');
}
let tracePoints = [];
let showSpiderRange = false;
const ohlcFields = ['candle-open', 'candle-high', 'candle-low', 'candle-close'];
let candleWindowReading=null,candleWindow=null;

function candleWindowScope(){
  if(view!=='bars'||state!=='ready'||!['Kraken','biquote','CSV'].includes(source)||
     !loadedInterval||String(byId('lens')?.value)!==String(loadedInterval))return null;
  return {view,source,interval:String(loadedInterval),symbol:currentSymbol()[0]};
}
function saveCandleWindowReading(bar,forming){
  const scope=bar?candleWindowScope():null;
  const period=scope?Number(scope.interval)*60:0;
  const cutoff=replayEnd===null?Date.now()/1000:(revealed().at(-1)?.[0]??0)+period;
  candleWindowReading=scope&&period>0&&cutoff>0?{...scope,request,replayEnd,
    cutoff,closed:!forming,ohlc:bar.slice(0,5)}:null;
  candleWindow?.refresh();
}
function makeCandleWindow(){
  const date=(seconds,options)=>new Intl.DateTimeFormat(language?'tr-TR':'en-GB',{...options,timeZone:'UTC'}).format(seconds*1000);
  const item=mountCandleDataView(document,{phrase,formatPrice:(n,symbol)=>priceText(n,symbol),
    formatDate:seconds=>date(seconds,{dateStyle:'short'}),formatTime:seconds=>date(seconds,{timeStyle:'short'})+' UTC'});
  let open=false;
  function refresh(){
    if(!open)return;
    const scope=candleWindowScope();
    const same=candleWindowReading?.request===request&&candleWindowReading?.replayEnd===replayEnd;
    item.update(scope,same?candleWindowReading:null);
  }
  return {element:item.element,refresh,open(){open=true;refresh();},close(){open=false;}};
}

function showOHLC(bar,{forming=false,gapBefore=false}={}) {
  saveCandleWindowReading(bar,forming);
  const container = byId('chart-ohlc');
  container.hidden = !bar;
  if (!bar) return;
  let current=byId('candle-reading-context');
  if(!current){
    current=document.createElement('div');
    current.id='candle-reading-context';
    current.append(document.createElement('dt'),document.createElement('dd'));
    container.prepend(current);
  }
  const [label,stamp]=current.children;
  const kind=forming?phrase('Open candle','Açık mum'):phrase('Closed candle','Kapanmış mum');
  const when=timeLabel(bar[0])+(gapBefore?phrase(' · Time gap before',' · Öncesinde zaman boşluğu'):'');
  if(label.textContent!==kind)label.textContent=kind;
  if(stamp.textContent!==when)stamp.textContent=when;
  ohlcFields.forEach((id, index) => {
    const item = byId(id);
    const text = priceText(bar[index + 1]);
    if (item.textContent !== text) item.textContent = text;
  });
  const change = byId('candle-change');
  const difference = bar[4] - bar[1];
  change.dataset.direction = difference > 0 ? 'up' : difference < 0 ? 'down' : '';
  const text = bar[1] === 0 ? '—' : new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
    style: 'percent', maximumFractionDigits: 2, signDisplay: 'exceptZero',
  }).format(difference / Math.abs(bar[1]));
  if (change.textContent !== text) change.textContent = text;
}

function priceTickStep(span, count) {
  const raw = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const unit = [1, 2, 2.5, 5, 10].find((candidate) => candidate >= raw / magnitude) || 10;
  return unit * magnitude;
}

let updateScenarioTriggerStrip=null,currentScenarioWeave=null;
const updateScenarioTriggerMarker=mountScenarioTriggerMarker(chart,button=>updateScenarioTriggerStrip?.toggleFrom(button));
const scenarioSpider=createScenarioSpider({
  schedule:callback=>requestAnimationFrame(callback),cancel:id=>cancelAnimationFrame(id),
  canAnimate:()=>{
    if(view!=='bars'||chartOffset||replayEnd!==null||document.hidden||!motionAllowed()||
      document.querySelector('dialog[open]'))return false;
    const rect=chart.getBoundingClientRect();
    return rect.width>0&&rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
  },
  onStart:()=>{
    cancelAnimationFrame(animation);progress=1;evidenceFraction=1;
    previousSpiderPosition=null;spiderTravel=0;
    spider.classList.add('active');spider.dataset.weave='scenario';
  },
  onStop:()=>{spider.classList.remove('active');delete spider.dataset.weave;},
  onPaint:()=>draw(),
});
const guided=createGuidedPlayback({
  paint:()=>draw(),allowed:()=>motionAllowed()&&!document.hidden&&!document.querySelector('dialog[open]'),
  schedule:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id)
});
let objectTreePanel=null,objectTreeAdamRun=null,objectTreeAdamPeer=null,objectTreeAdamSerial=0;
const adamRunKeys=new WeakMap(),hiddenAdamRuns=new WeakSet(),objectTreeLayers=createScopedLayerMask();
function objectTreeScope(){
  if(view!=='bars'||state!=='ready'||replayEnd!==null||!bars.length||!loadedInterval||
     String(byId('lens')?.value)!==String(loadedInterval))return '';
  return marketDrawingScope({kind:view,status:state,source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker});
}
function objectTreeCurrentKey(scope){
  const tab=chartPanel.querySelector('[data-chart-tab][aria-selected=true]')?.dataset.chartTab||'primary';
  return JSON.stringify([scope,request,tab]);
}
function objectTreeAdamKey(active){
  if(!adamRunKeys.has(active))adamRunKeys.set(active,'adam-'+(++objectTreeAdamSerial));
  return adamRunKeys.get(active);
}
function objectTreeSnapshot(){
  const scope=objectTreeScope();
  if(!scope)return null;
  const key=objectTreeCurrentKey(scope);
  const manual=marketDrawings.treeItems(scope).flatMap(item=>{
    const object=chartObjects.find(def=>def.id===item.kind);
    return object?[{...item,label:phrase(object.en,object.tr)}]:[];
  });
  const adam=[objectTreeAdamRun,objectTreeAdamPeer].filter(active=>active&&!active.running&&active.visible&&active.identity===guidedIdentity())
    .map(active=>({id:objectTreeAdamKey(active),visible:!hiddenAdamRuns.has(active),label:active.anchor?active.anchor.label:active.plan?
      phrase('ADAM scenario drawing','ADAM senaryo çizimi'):active.watch?.channel?.request?.fx?
      phrase('FX price zones','FX fiyat bölgeleri'):active.watch?.channel?.request?.kind==='historyRange'?
      active.watch.channel.levels.map(l=>l.name).join(' / '):active.watch?
      phrase('ADAM watched levels','ADAM izleme seviyeleri'):phrase('ADAM structure drawing','ADAM yapı çizimi')}));
  const indicator=Object.entries(layerNames).flatMap(([id,[en,tr]])=>enabled.has(id)&&(!spotlight||spotlight===id)?
    [{id,visible:!objectTreeLayers.has(scope,id),locked:id==='levels',label:phrase(en,tr)}]:[]);
  return {key,label:[currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · '),
    groups:[{kind:'manual',items:manual},{kind:'adam',items:adam},{kind:'indicator',items:indicator}]};
}
function adamDrawingOwnershipSnapshot(group){
  const tree=pairWorkspace?.isOpen()?null:objectTreeSnapshot();
  if(!tree)return null;
  return {...tree,groups:tree.groups.filter(({kind})=>group==='all'||group===kind)
    .map(({kind,items})=>({kind,items:items.map(({id,label,visible})=>({id,label,visible}))}))};
}
function applyObjectTreeVisibility(action,key){
  const scope=objectTreeScope(),current=objectTreeSnapshot();
  const row=current?.groups.find(item=>item.kind===action.kind)?.items.find(item=>item.id===action.id);
  if(!scope||!current||current.key!==key||!row||row.locked||row.visible===action.visible)return false;
  if(action.kind==='manual'){
    if(!marketDrawings.setItemVisible(scope,action.id,action.visible))return false;
  }else if(action.kind==='adam'){
    const active=[objectTreeAdamRun,objectTreeAdamPeer].find(item=>item&&objectTreeAdamKey(item)===action.id);
    if(!active||active.running)return false;
    if(action.visible)hiddenAdamRuns.delete(active);else hiddenAdamRuns.add(active);
  }else if(action.kind==='indicator'){
    if(!objectTreeLayers.set(scope,action.id,!action.visible))return false;
  }else return false;
  draw();return true;
}
const clearGuided=document.createElement('button');
clearGuided.type='button';clearGuided.hidden=true;clearGuided.className='adam-clear-plot';stage.append(clearGuided);
function resetGuided(){
  guided.stop();clearGuided.hidden=true;
}
clearGuided.addEventListener('click',()=>{
  const result=clearAdamGuided('latest');
  if(result==='absent')resetGuided();
  draw();chart.focus({preventScroll:true});
});
function clearAdamGuided(target,finish){
  if(target==='latest'&&removeScenarioLayer())return 'removed';
  const active=guided.get();
  return guided.clear(target,guidedIdentity(),{animate:active&&!hiddenAdamRuns.has(active),finish});
}
function runAdamClearChart(){
  const scope=objectTreeScope(),manual=marketDrawings.get();
  if(!scope||manual.scope!==scope||pairWorkspace?.isOpen()||byId('pair-compare')?.open){
    replyAdam(phrase('Open a single candle chart to clear its drawings.',
      'Çizimleri temizlemek için tek bir mum grafiği aç.'));return;
  }
  const hadDrawings=Boolean(manual.items.length||manual.mode||chartQuestion?.study||chartQuestion?.guidedPending||chartQuestion?.studyJob);
  const viewport=studyProjection();
  chartQuestion?.dialogueJob?.abort();
  const count=guided.clearChart(guidedIdentity(),chartTabOwner());
  if(viewport)removeScenarioLayer();
  const cleared=marketDrawings.restore(scope,[]);
  if(!cleared)return;
  const visible=marketDrawings.get();
  replyAdam(!visible.items.length&&!visible.mode?
    hadDrawings||count||viewport?phrase('Cleared the drawings on this chart. Saved drawing sets were kept.',
      'Bu grafikteki çizimleri temizledim. Kayıtlı çizim setlerine dokunmadım.'):
      phrase('This chart has no drawings to clear.','Bu grafikte temizlenecek çizim yok.'):
    phrase('Could not verify that all drawings were cleared.','Çizimlerin tamamen temizlendiğini doğrulayamadım.'));
  draw();
}
function guidedIdentity(){
  return JSON.stringify([currentSymbol()[0],loadedInterval,source,view,replayEnd,state,bars.at(-1)?.[0]]);
}
function startGuided({plan=null,examples=null,watch=null,anchor=null,label,verify,beforeStart}){
  layerMostRecent=false;
  const owner=chartQuestion,identity=guidedIdentity(),anchorScope=anchor?adamAnchorFailureScope():null;
  owner.focusWhenReady=false;owner.guidedPending=true;
  if(!chartReadingDock.isOpen()){owner.guidedPending=false;return;}
  if(beforeStart){
    if(!chartReadingDock.showChart({protectDraft:true})||owner!==chartQuestion||identity!==guidedIdentity()||!beforeStart()){
      owner.guidedPending=false;
      if(owner===chartQuestion){owner.watchLevel.changed=true;owner.watchLevel.started=false;renderChartAnswer();}
      return;
    }
  }
  scenarioSpider.stop();
  chartReadingDock.response('drawing',label);
  if(!beforeStart)chartReadingDock.showChart({protectDraft:true});
  const group=watch?.channel?.request?.fx?'fx':owner.studyOverlay&&examples?'structure':null;
  guided.start({plan,examples,watch,anchor,anchorScope,identity,owner,group,
    ownerKey:group?chartTabOwner():null,count:plan?3:examples?.length??watch?.channel?.levels.length??1,
    finish:visible=>{
      owner.guidedPending=false;
      if(owner!==chartQuestion){resetGuided();draw();return;}
      const same=identity===guidedIdentity()&&(!anchor||anchorScope===adamAnchorFailureScope());
      if(!visible||!same||!verify()){
        resetGuided();
        if(anchor&&same)chartQuestion=adamAnchorFailureReply(visible?'finish-proof':'finish-display',anchorScope);
        else chartQuestion={workspaceReply:anchor?
          phrase('The chart changed before I could verify the drawing.','Çizimi doğrulayamadan grafik değişti.'):
          phrase('The drawing no longer fits this chart. Check the context and try again.',
            'Çizim bu grafik görünümünde doğrulanamadı. Grafiği kontrol edip tekrar dene.')};
        draw();
      }
      if(visible&&chartQuestion===owner){
        if(anchor)owner.anchorVerified={anchor,scope:anchorScope};
        chartReadingDock.recordVerified?.(phrase('Drawing verified on the active chart.','Çizimin etkin grafikte göründüğü doğrulandı.'));
      }
      renderChartAnswer(undefined,{afterDraw:true});
    }});
}

function runAdamCandleCsv(action){
  if(action.kind==='choose'){
    replyAdam(phrase('Which CSV? For the active chart try “Download the last 50 closed candles as CSV”.',
      'Hangi CSV? Açık grafik için “Bu grafiğin son 50 kapanmış mumunu CSV indir” yazabilirsin.'));return;
  }
  if(action.kind==='limit'){
    replyAdam(phrase('Choose between 1 and 5,000 candles.','1 ile 5.000 arasında mum sayısı seç.'));return;
  }
  const symbol=currentSymbol()[0],period=String(loadedInterval);
  if(view!=='bars'||state!=='ready'||replayEnd!==null||chartOffset||pairWorkspace?.isOpen()||
    String(byId('lens')?.value)!==period){
    replyAdam(phrase('Return to the latest candles on a single chart. No file was created.',
      'Tek grafikte son mumlara dön. Dosya oluşturmadım.'));return;
  }
  const file=buildAdamCandleCsv(bars,{limit:action.limit,interval:period,source,symbol,now:Date.now()/1000});
  if(!file||!downloadAdamCsv(document,file)){
    replyAdam(phrase('I couldn’t start the CSV download for this chart.','Bu grafik için CSV indirmesini başlatamadım.'));return;
  }
  const partial=action.limit!==null&&file.count<action.limit?phrase(' · fewer candles loaded',' · daha az mum yüklü'):'';
  const gaps=file.gaps?phrase(' · time gaps preserved',' · zaman boşlukları korundu'):'';
  replyAdam(symbol+' · '+period+phrase('m',' dk')+' · '+source+'\n'+
    phrase('CSV download started: ','CSV indirmesini başlattım: ')+file.count+
    phrase(' closed candles (UTC)',' kapanmış mum (UTC)')+partial+gaps+'.');
}

function runAdamAnchorDrawing(action){
  if(action.kind==='price-ambiguous'){
    replyAdam(phrase('Write one unambiguous price, for example 3650 or 3650.50, without a thousands separator.',
      'Tek bir fiyat yaz: 3650 ya da 3650,50 gibi. Binlik ayırıcı kullanma.'));return;
  }
  if(action.kind==='same-candle'){
    replyAdam(phrase('A trend line needs two distinct candles. Try the previous and the latest closed candle.',
      'Trend çizgisi için iki ayrı mum seç: önceki mum ve son kapanan mum gibi.'));return;
  }
  const blocked=()=>replyAdam(phrase('Open the latest closed candles on a single market chart. Nothing was drawn.',
    'Tek piyasa grafiğinde son kapanan mumlara dön. Grafiğe bir şey çizmedim.'));
  if(!adamChainProof()||chartOffset||pairWorkspace?.isOpen()||marketDrawings.get().mode){blocked();return;}
  const current=()=>proveAdamAnchorDrawing(action,revealed(),Number(loadedInterval)*60,Date.now()/1000);
  const proof=current();
  if(!proof){recordAdamAnchorFailure('candles');return;}
  if(!chartFrame){recordAdamAnchorFailure('frame');return;}
  if(proof.points.some(p=>p.time!==undefined&&!chartFrame.times.includes(p.time)||
      proof.kind!=='vertical'&&(p.price<chartFrame.min||p.price>chartFrame.max))){
    recordAdamAnchorFailure('outside');return;
  }
  const label=proof.kind==='horizontal'?phrase('Horizontal line','Yatay çizgi'):
    proof.kind==='vertical'?phrase('Vertical line','Dikey çizgi'):phrase('Trend line','Trend çizgisi');
  const detail=proof.kind==='horizontal'?priceText(proof.points[0].price):
    proof.points.map(p=>timeLabel(p.time)+(proof.kind==='vertical'?'':' · '+priceText(p.price))).join(' → ');
  const context=[currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · ');
  const signature=JSON.stringify(proof);
  chartQuestion={workspaceReply:context+'\n'+label+' · '+detail,rangeVerified:true};
  startGuided({anchor:{proof,label},label,verify:()=>JSON.stringify(current())===signature&&!feedWarning&&!chartOffset});
}

function adamAnchorFailureScope(){
  const tab=chartPanel.querySelector('[data-chart-tab][aria-selected=true]')?.dataset.chartTab||'primary';
  return JSON.stringify([tab,chartTabOwner(),guidedIdentity(),chartBroker,chartOffset,
    Boolean(pairWorkspace?.isOpen()),String(byId('lens')?.value)]);
}
function adamAnchorFailureText(reason){
  if(reason==='candles')return phrase('I couldn’t verify the requested candles. Nothing was drawn.',
    'Tarif ettiğin mumları doğrulayamadım. Çizmedim.');
  if(reason==='frame')return phrase('I couldn’t verify the visible chart range. Nothing was drawn.',
    'Grafiğin görünür aralığını doğrulayamadım. Çizmedim.');
  if(reason==='outside')return phrase('The points were outside the visible chart. Nothing was drawn.',
    'Noktalar görünür grafik aralığının dışındaydı. Çizmedim.');
  if(reason==='finish-display')return phrase('I couldn’t verify that the line appeared on the chart.',
    'Çizimin grafikte göründüğünü doğrulayamadım.');
  if(reason==='finish-proof')return phrase('I couldn’t verify that the drawing points were still valid.',
    'Çizim noktalarının hâlâ geçerli olduğunu doğrulayamadım.');
  return phrase('I couldn’t verify why the last line request did not draw.',
    'Son çizgi isteğinin neden çizilmediğini doğrulayamıyorum.');
}
function adamAnchorFailureReply(reason,scope=adamAnchorFailureScope()){
  return {workspaceReply:adamAnchorFailureText(reason),anchorFailure:{reason,scope,at:Date.now()}};
}
function recordAdamAnchorFailure(reason){
  chartQuestion=adamAnchorFailureReply(reason);
  renderChartAnswer();
}
function explainAdamAnchorFailure(){
  const previous=chartQuestion?.anchorFailure, age=previous?Date.now()-previous.at:Infinity;
  const valid=age>=0&&age<=90000&&previous.scope===adamAnchorFailureScope();
  presentAdamAnchorNotice(adamAnchorFailureText(valid?previous.reason:null));
}
function explainAdamAnchorVisibility(){
  const run=guided.get(),scope=adamAnchorFailureScope(),previous=chartQuestion?.anchorVerified;
  const same=Boolean(run?.anchor&&run.owner===chartQuestion&&run.anchorScope===scope);
  const completed=Boolean(previous?.scope===scope&&previous.anchor);
  let text;
  if(same&&run.reversing)text=phrase('The line is being removed.','Çizgi kaldırılıyor.');
  else if(same&&run.running)text=phrase('The line is not verified yet; drawing is in progress.',
    'Çizim sürüyor; çizginin göründüğü henüz doğrulanmadı.');
  else if(same&&completed&&previous.anchor===run.anchor&&objectTreeAdamRun===run&&hiddenAdamRuns.has(run))
    text=phrase('The line is on this chart but is hidden.','Çizgi bu grafikte var ama gizli.');
  else if(same&&completed&&previous.anchor===run.anchor&&objectTreeAdamRun===run&&run.frame?.done&&run.visible===true)
    text=phrase('Visible on this chart: ','Bu grafikte görünür: ')+run.anchor.label;
  else if(completed)text=phrase('The line was verified earlier, but I can’t confirm it is visible now.',
    'Çizgi önce doğrulandı ama şu anda görünür olduğunu doğrulayamıyorum.');
  else text=phrase('I can’t verify a completed line from the last request on this chart.',
    'Bu grafikte son isteğe ait tamamlanmış bir çizgiyi doğrulayamıyorum.');
  presentAdamAnchorNotice(text);
}
function explainAdamAnchorDetails(){
  const run=guided.get(),scope=adamAnchorFailureScope(),receipt=chartQuestion?.anchorVerified;
  const unavailable=()=>presentAdamAnchorNotice(phrase('I couldn’t verify the line’s coordinates on this chart.',
    'Bu grafikte çizginin noktalarını doğrulayamadım.'));
  if(!run?.anchor||run!==objectTreeAdamRun||run.owner!==chartQuestion||run.anchorScope!==scope||
    receipt?.scope!==scope||receipt.anchor!==run.anchor||run.running||run.reversing||!run.frame?.done)return unavailable();
  const {proof,label}=run.anchor;
  if(!Array.isArray(proof?.points))return unavailable();
  const [a,b]=proof.points;
  const validTime=p=>Number.isSafeInteger(p?.time)&&p.time>=0;
  let detail;
  if(proof.kind==='horizontal'&&proof.points.length===1&&Number.isFinite(a?.price))
    detail=phrase('Line level: ','Çizgi seviyesi: ')+priceText(a.price);
  else if(proof.kind==='vertical'&&proof.points.length===1&&validTime(a))
    detail=phrase('Candle time: ','Mum zamanı: ')+timeLabel(a.time)+
      phrase(' · A vertical line has no fixed price.',' · Dikey çizginin sabit bir fiyatı yok.');
  else if(proof.kind==='trend'&&proof.points.length===2&&validTime(a)&&validTime(b)&&a.time<b.time&&
    Number.isFinite(a.price)&&Number.isFinite(b.price))
    detail=phrase('Start: ','Başlangıç: ')+timeLabel(a.time)+' · '+priceText(a.price)+'\n'+
      phrase('End: ','Bitiş: ')+timeLabel(b.time)+' · '+priceText(b.price);
  else return unavailable();
  const viewNote=hiddenAdamRuns.has(run)?phrase('The line is hidden.','Çizgi gizli.'):
    run.visible!==true?phrase('The line is not verified as currently visible.','Çizginin şu anda görünür olduğunu doğrulayamıyorum.'):null;
  presentAdamAnchorNotice([label,detail,viewNote].filter(Boolean).join('\n'));
}
function runAdamOwnAnchorVisibilityEdit({visible}){
  const run=guided.get(),receipt=chartQuestion?.anchorVerified,scope=adamAnchorFailureScope();
  const say=presentAdamAnchorNotice;
  const valid=()=>Boolean(objectTreeScope()&&!pairWorkspace?.isOpen()&&run?.anchor&&
    run===guided.get()&&run===objectTreeAdamRun&&run.owner===chartQuestion&&
    run.anchorScope===scope&&receipt?.scope===scope&&receipt.anchor===run.anchor&&
    scope===adamAnchorFailureScope()&&!run.running&&!run.reversing&&run.frame?.done);
  if(!valid()||typeof visible!=='boolean'){
    say(phrase('I couldn’t verify a completed line of mine on this chart. Nothing was changed.',
      'Bu grafikte tamamlanmış kendi çizgimi doğrulayamadım. Bir şey değiştirmedim.'));return;
  }
  const hidden=hiddenAdamRuns.has(run);
  if(visible!==hidden){
    say(hidden?phrase('My line is already hidden.','Çizgim zaten gizli.'):run.visible===true?
      phrase('My line is already visible.','Çizgim zaten görünür.'):
      phrase('My line is not hidden, but I couldn’t verify it is on screen.',
        'Çizgim gizli değil ama ekranda göründüğünü doğrulayamadım.'));return;
  }
  if(!visible&&run.visible!==true){
    say(phrase('I couldn’t verify this line is visible. Nothing was changed.',
      'Çizginin görünür olduğunu doğrulayamadım. Bir şey değiştirmedim.'));return;
  }
  if(visible)hiddenAdamRuns.delete(run);else hiddenAdamRuns.add(run);
  draw();
  if(!valid()||hiddenAdamRuns.has(run)===visible||(visible&&run.visible!==true)){
    if(hidden)hiddenAdamRuns.add(run);else hiddenAdamRuns.delete(run);
    if(guided.get()===run&&scope===adamAnchorFailureScope())draw();
    say(phrase('I couldn’t verify the change. The previous visibility setting was kept.',
      'Değişikliği doğrulayamadım. Önceki görünürlük ayarı korundu.'));return;
  }
  say(visible?phrase('My line is visible again.','Kendi çizgimi yeniden gösterdim.'):
    phrase('I hid my line without deleting it.','Kendi çizgimi silmeden gizledim.'));
}
function clarifyAdamDrawingKeep(){
  presentAdamAnchorNotice(phrase(
    'Do you mean hide it or save it? To hide my last verified line, say “Kendi çizgini gizle”. To save your manual drawings, say “Çizimlerimi ‘Set adı’ olarak kaydet” with a name. I haven’t changed anything.',
    'Gizlemek mi, kaydetmek mi istiyorsun? Benim son çizgimi gizlemek için “Kendi çizgini gizle” yazabilirsin. Elle yaptığın çizimleri kaydetmek için bir ad ver: “Çizimlerimi ‘Set adı’ olarak kaydet”. Henüz bir şey değiştirmedim.'));
}
function presentAdamAnchorNotice(text){
  const answer=byId('question-answer');
  answer.textContent=text;
  answer.dataset.context='notice';
  chartReadingDock.showStudies?.(null);
  chartReadingDock.showEvidence?.('');
  chartReadingDock.response('notice');
}

function runAdamSavedDrawing(action){
  const scope=objectTreeScope();
  const drawing=marketDrawings.get();
  if(!scope||drawing.scope!==scope||drawing.mode||pairWorkspace?.isOpen()){
    replyAdam(phrase('Open the saved set’s symbol and timeframe first.','Önce çizim setinin sembolünü ve zaman dilimini aç.'));return;
  }
  if(action.kind==='choose-restore'||action.kind==='restore-choice'){
    const pending=chartQuestion?.savedDrawingRestore;
    const age=pending?Date.now()-pending.at:Infinity;
    if(action.kind==='restore-choice'&&(!pending||age<0||age>90000)){
      replyAdam(phrase('No pending restore. First ask which saved drawing to load.',
        'Bekleyen bir yükleme seçimi yok. Önce “Kayıtlı çizimi yükle” yaz.'));return;
    }
    const context=objectTreeCurrentKey(scope),items=JSON.stringify(drawing.items);
    const catalog=savedDrawings?.execute({kind:'list'},scope);
    if(catalog?.kind!=='ok'){
      replyAdam(phrase('Saved drawing sets could not be read. Nothing was loaded.',
        'Kayıtlı çizim setlerini okuyamadım. Bir şey yüklemedim.'));return;
    }
    const catalogStamp=JSON.stringify(catalog.sets);
    const counts=new Map();
    for(const set of catalog.sets)counts.set(set.name,(counts.get(set.name)??0)+1);
    const names=[...counts].filter(([name,count])=>count===1&&!/["'“”‘’]/u.test(name)).map(([name])=>name);
    if(action.kind==='choose-restore'){
      if(!names.length){
        replyAdam(catalog.sets.length?phrase('No unambiguous set can be selected in chat. Check Saved Drawings.',
          'Sohbetten seçilebilen tekil bir set yok. Kayıtlı Çizimler bölümünü kontrol et.'):
          phrase('No saved drawing sets on this chart and timeframe.','Bu grafik ve zaman diliminde kayıtlı çizim seti yok.'));return;
      }
      const listed=names.slice(0,6).join(' · ')+(names.length>6?phrase(' · and more',' · ve diğerleri'):'');
      chartQuestion={workspaceReply:phrase('Which set should I load? ','Hangi seti yükleyeyim? ')+listed+'\n'+
        phrase('Reply with Restore set: “Exact name”. Nothing has been loaded yet.',
          'Açılacak set: “Tam ad” biçiminde yanıtla. Henüz bir şey yüklemedim.'),
        savedDrawingRestore:{context,items,catalogStamp,at:Date.now()}};
      renderChartAnswer();return;
    }
    if(pending.context!==context||pending.items!==items||pending.catalogStamp!==catalogStamp){
      replyAdam(phrase('The chart or saved sets changed. Nothing was loaded.',
        'Grafik veya kayıtlı setler değişti. Bir şey yüklemedim.'));return;
    }
    if(!names.includes(action.name)){
      chartQuestion.workspaceReply=phrase('That exact name isn’t among the choices. Nothing was loaded.',
        'Bu tam ad seçeneklerde yok. Bir şey yüklemedim.');
      renderChartAnswer();return;
    }
    action={kind:'restore',name:action.name};
  }
  if(action.kind==='need-name'||action.kind==='provide-name'){
    const context=objectTreeCurrentKey(scope);
    if(action.kind==='need-name'){
      if(!Array.isArray(drawing.items)||!drawing.items.length){
        replyAdam(phrase('There are no manual drawings on this chart to save.',
          'Bu grafikte kaydedebileceğim elle yapılmış çizim yok.'));return;
      }
      chartQuestion={workspaceReply:phrase('What should I name your manual drawing set? Reply with Set name: “My lines”. Nothing has been saved yet.',
        'Elle yaptığın çizimlerin set adı ne olsun? Örneğin Set adı: “Çizgilerim” yaz. Henüz bir şey kaydetmedim.'),
        savedDrawingName:{context,items:JSON.stringify(drawing.items),at:Date.now()}};
      renderChartAnswer();return;
    }
    const pending=chartQuestion?.savedDrawingName,age=pending?Date.now()-pending.at:Infinity;
    if(!pending||age<0||age>90000){
      replyAdam(phrase('No current save request. Ask me to save your manual drawings first.',
        'Bekleyen bir kayıt isteği yok. Önce “Çizimlerimi kaydet” yaz.'));return;
    }
    if(pending.context!==context||pending.items!==JSON.stringify(drawing.items)){
      replyAdam(phrase('The chart or manual drawings changed. Nothing was saved.',
        'Grafik veya elle yaptığın çizimler değişti. Bir şey kaydetmedim.'));return;
    }
    action={kind:'save',name:action.name};
  }
  const result=savedDrawings?.execute(action.kind==='inspect'?{kind:'list'}:action,scope);
  const label=currentSymbol()[0]+' · '+String(loadedInterval)+phrase('m',' dk');
  const notes={
    saved:phrase('Saved in this browser: ','Bu tarayıcıya kaydettim: ')+action.name,
    duplicate:phrase('That name already exists; it was not overwritten.','Bu isim zaten var. Üzerine yazmadım.'),
    history:phrase('The original anchor candles are not loaded. Nothing was changed.','Çizimin bağlı olduğu mumlar yüklü değil. Grafiği değiştirmedim.'),
    missing:phrase('No exact name on this chart and timeframe.','Bu grafik ve zaman diliminde o adla kayıt yok.'),
    ambiguous:phrase('More than one set has this name. Nothing was loaded.','Bu adla birden fazla set var. Bir şey yüklemedim.'),
    full:phrase('Drawing capacity reached; nothing was changed.','Çizim sınırına ulaşıldı. Değişiklik yapmadım.'),
    scope:phrase('The chart changed; nothing was loaded.','Grafik değişti. Çizimleri yüklemedim.'),
    invalid:phrase('Draw at least one object and provide a set name.','Önce bir çizim yap ve sete bir ad ver.')
  };
  if(action.kind==='inspect-anchors'&&result?.kind==='anchors'){
    const title=label+'\n'+action.name;
    if(!result.anchors.length){
      replyAdam(title+'\n'+phrase('This set has no candle-time anchors.','Bu sette mum zamanına bağlı nokta yok.'));return;
    }
    const missing=result.anchors.filter(entry=>!entry.loaded).length;
    const count=phrase('Candle open times (UTC): ','Mum açılış zamanları (UTC): ')+result.anchors.length+
      ' · '+phrase('Not loaded: ','Yüklü değil: ')+missing;
    const rows=result.anchors.slice(0,6).map(({time,loaded})=>
      new Date(time*1000).toISOString().slice(0,19).replace('T',' ')+' · '+
      (loaded?phrase('Loaded','Yüklü'):phrase('Not loaded','Yüklü değil')));
    const remaining=result.anchors.length-rows.length;
    if(remaining)rows.push(phrase('And '+remaining+' more.','Ve '+remaining+' mum daha.'));
    replyAdam([title,count,...rows].join('\n'));return;
  }
  if(action.kind==='check-restore'){
    if(result?.kind==='check-ready'){
      const text=result.added?phrase('With the current candles and drawing limit, '+result.added+' drawings could be added.',
        'Şu anki mumlar ve çizim sınırıyla '+result.added+' çizim eklenebilir.'):
        phrase('These drawings are already on the chart.','Bu çizimler zaten grafikte.');
      replyAdam(label+'\n'+text+' '+phrase('Nothing was loaded.','Bir şey yüklemedim.'));return;
    }
    if(result?.kind==='history'&&Number.isInteger(result.missing)&&result.missing>0){
      replyAdam(label+'\n'+phrase('Cannot load yet: '+result.missing+' anchor candles are missing from the chart. Nothing was loaded.',
        'Şu an yüklenemez: çizime bağlı '+result.missing+' mum grafikte yüklü değil. Bir şey yüklemedim.'));return;
    }
  }
  if(result?.kind==='ok'&&action.kind==='inspect'){
    const matches=result.sets.filter(set=>set.name===action.name);
    if(matches.length!==1){
      replyAdam(label+'\n'+(matches.length?phrase('There are multiple saved sets with that name; I couldn’t verify which to read.',
        'Bu adla birden fazla kayıt var. Hangisini okuyacağımı doğrulayamadım.'):notes.missing));return;
    }
    const counts=new Map();
    for(const {kind} of matches[0].objects)counts.set(kind,(counts.get(kind)??0)+1);
    const types=[...counts].map(([id,count])=>{
      const object=chartObjects.find(def=>def.id===id);
      return object?phrase(object.en,object.tr)+(count>1?' ×'+count:''):null;
    });
    if(types.some(type=>type===null)){
      replyAdam(phrase('I couldn’t verify the drawing types.','Çizim türlerini doğrulayamadım.'));return;
    }
    replyAdam(label+'\n'+matches[0].name+' ('+matches[0].objects.length+'): '+types.join(' · '));return;
  }
  if(result?.kind==='ok'){
    const sets=result.sets.map(set=>set.name+' ('+set.objects.length+')');
    replyAdam(label+'\n'+(sets.length?sets.join(' · '):phrase('No saved sets on this chart.','Bu grafikte kayıtlı çizim seti yok.')));return;
  }
  if(result?.kind==='restore'){
    if(result.added)chartReadingDock.showChart({protectDraft:true});
    replyAdam(label+'\n'+(result.added?phrase('Loaded '+result.added+' drawings at their original anchors.',
      result.added+' çizimi özgün konumlarına yükledim.'):phrase('Those drawings are already on the chart.','Bu çizimler zaten grafikte.')));return;
  }
  replyAdam(label+'\n'+(notes[result?.kind]??phrase('Drawing storage is unavailable. Nothing was changed.','Kayıtlı çizimlere erişemedim. Değişiklik yapmadım.')));
}

function adamPriceScaleScope(type=chartType){
  return JSON.stringify([currentSymbol()[0],String(loadedInterval),source,chartBroker,request,type,replayEnd,chartOffset]);
}

function adamVisibleCandleCount(priceBars,closedCount,scale){
  if(!Number.isFinite(scale?.min)||!Number.isFinite(scale?.max)||scale.max<=scale.min||
    !Number.isInteger(closedCount)||closedCount<0||closedCount>priceBars.length||priceBars.length-closedCount>1)return null;
  let closed=0,forming=0,firstClosed=null,lastClosed=null;
  for(const [i,row] of priceBars.entries()){
    const high=row?.[2],low=row?.[3];
    if(!Number.isFinite(high)||!Number.isFinite(low)||high<low)return null;
    if(high<scale.min||low>scale.max)continue;
    if(i<closedCount){firstClosed??=i;lastClosed=i;closed++;}else forming++;
  }
  return {closed,forming,firstClosed,lastClosed};
}

// Only ADAM-initiated attempts, in this page's memory. Never written to storage.
let lastAdamChartRetry=null;
function cancelAdamChartRetryReceipt(){
  if(lastAdamChartRetry?.phase==='pending')lastAdamChartRetry=null;
}
function readAdamChartRetryReceipt(){
  const receipt=lastAdamChartRetry,current=adamChartRetryOwner();
  if(!receipt||receipt.owner!==current||pairWorkspace?.isOpen()||source==='CSV'||
    (receipt.phase==='loaded'&&receipt.feed!==source))
    return phrase('No verified ADAM retry result for this chart. I did not start a new request.',
      'Bu grafik için doğrulanmış bir ADAM yeniden deneme sonucu yok. Yeni istek başlatmadım.');
  if(receipt.phase==='pending')
    return phrase('The ADAM retry is still running. I did not start another request.',
      'ADAM’ın yeniden denemesi hâlâ sürüyor. Yeni istek başlatmadım.');
  const label=receipt.symbol+' · '+receipt.interval+phrase(' min',' dk');
  return label+' · '+(receipt.phase==='loaded'?phrase(
    'Candles loaded on the last ADAM retry.', 'ADAM’ın son yeniden denemesinde mumlar yüklendi.'):
    phrase('On the last ADAM retry I could not verify that candles loaded.',
      'ADAM’ın son yeniden denemesinde mumların yüklendiğini doğrulayamadım.'));
}

function adamChartRetryOwner(){
  return objectTreeCurrentKey(chartTabOwner());
}

async function runAdamChartRetry(owner){
  const notice=(en,tr)=>replyAdam(phrase(en,tr));
  if(owner!==adamChartRetryOwner())
    return notice('The chart changed. I did not retry.','Grafik değişti. Yeniden denemedim.');
  if(view!=='bars'||source==='CSV'||replayEnd!==null||pairWorkspace?.isOpen()||marketDrawings.get().mode||
    String(byId('lens')?.value)!==String(loadedInterval)||!isChartMarketPeriod(loadedInterval)||uploadState==='reading')
    return notice('The current view does not support a live candle retry.','Bu görünümde canlı mumlar yeniden yüklenemez.');
  if(chartQuestion?.chartRetry?.pending&&chartQuestion.chartRetry.owner===owner){
    renderChartAnswer();return;
  }
  if(state==='loading')return notice('Candles are already loading. I did not start another request.',
    'Mumlar zaten yükleniyor. Yeni istek başlatmadım.');
  if(state!=='error')return notice('The chart is not in a load-error state. I did not reload.',
    'Grafik yükleme hatası durumunda değil. Yeniden yüklemedim.');
  if(navigator.onLine===false)return notice('The browser is offline. I did not retry.',
    'Tarayıcı çevrimdışı. Yeniden denemedim.');
  if(feedIssue==='limited'&&refreshDue>Date.now())return notice(
    'The data source is still limiting requests. I did not retry.','Veri kaynağı istekleri hâlâ sınırlıyor. Yeniden denemedim.');
  if(!canRetryMarket())return notice('A retry is not available right now.','Şu anda yeniden deneme yapılamıyor.');
  const [symbol,usesKraken]=currentSymbol(),interval=String(loadedInterval),start=request;
  const attempt={chartRetry:{pending:true,owner:null}};
  const receipt={phase:'pending',owner:null,symbol,interval};
  lastAdamChartRetry=receipt;
  chartQuestion=attempt;
  const reload=loadMarket({remember:false,retry:true});
  const active=adamChartRetryOwner();
  attempt.chartRetry.owner=receipt.owner=active;
  let failed=false;
  try{await reload;}catch{failed=true;}
  if(lastAdamChartRetry!==receipt)return;
  const canReply=chartQuestion===attempt&&chartReadingDock?.isOpen();
  if(request!==start+1||adamChartRetryOwner()!==active||pairWorkspace?.isOpen()||
      String(loadedInterval)!==interval||String(byId('lens')?.value)!==interval||currentSymbol()[0]!==symbol){
    lastAdamChartRetry=null;
    if(canReply)notice('The chart changed before I could verify the retry.','Yeniden denemeyi doğrulamadan grafik değişti.');
    return;
  }
  const loaded=!failed&&state==='ready'&&source===(usesKraken?'Kraken':'biquote')&&!feedWarning&&bars.length>0;
  receipt.phase=loaded?'loaded':'unverified';
  receipt.feed=loaded?source:null;
  if(!canReply)return;
  if(!loaded)return notice('I retried, but could not verify that the candles loaded.','Yeniden denedim ama mumların yüklendiğini doğrulayamadım.');
  replyAdam(symbol+' · '+interval+phrase(' min',' dk')+' · '+phrase(
    'Candles loaded on the same chart after retrying.','Yeniden denemeden sonra aynı grafikte mumlar yüklendi.'));
}

function adamAutoRefreshEditOwner(){
  return JSON.stringify([objectTreeCurrentKey(chartTabOwner()),autoFollow,source,chartOffset]);
}
function runAdamAutoRefreshEdit(value,owner){
  const control=()=>byId('auto-follow');
  const verified=()=>Boolean(control()&&!control().disabled&&control().getAttribute('aria-pressed')===String(autoFollow));
  const sameChart=()=>objectTreeCurrentKey(chartTabOwner());
  if(typeof value!=='boolean'||owner!==adamAutoRefreshEditOwner())return phrase(
    'The chart or preference changed. I did not change automatic refresh.',
    'Grafik veya yenileme ayarı değişti. Otomatik yenilemeye dokunmadım.');
  if(view!=='bars'||!['biquote','Kraken'].includes(source)||!isChartMarketPeriod(loadedInterval)||
     String(byId('lens')?.value)!==String(loadedInterval)||pairWorkspace?.isOpen()||replayEnd!==null||
     uploadState==='reading'||marketDrawings.get().mode||!canFollow()||!verified()||
     (value&&(navigator.onLine===false||document.hidden)))return phrase(
    'I can change automatic refresh only on an eligible main chart. Nothing was changed.',
    'Otomatik yenilemeyi yalnız uygun bir ana grafikte değiştirebilirim. Ayara dokunmadım.');
  if(autoFollow===value)return value?phrase('Automatic refresh was already on.','Otomatik yenileme zaten açıktı.'):
    phrase('Automatic refresh was already off.','Otomatik yenileme zaten kapalıydı.');
  const before=sameChart(),button=control();
  button.click();
  if(sameChart()!==before||button!==control()||!verified()||autoFollow!==value)return phrase(
    'I could not verify the changed automatic refresh setting on the same chart.',
    'Otomatik yenileme değişikliğini aynı grafikte doğrulayamadım.');
  let saved=false;
  try{saved=localStorage.getItem('adam-follow-candles')===(value?'on':'off');}catch{}
  const result=value?phrase('Automatic refresh is on. This does not verify that new candles have arrived.',
    'Otomatik yenilemeyi açtım. Yeni mum geldiğini doğrulamadım.'):
    phrase('Automatic refresh is off.','Otomatik yenilemeyi kapattım.');
  return saved?result:result+' '+phrase('I could not verify that the preference was saved.',
    'Ayarın bu tarayıcıya kaydedildiğini doğrulayamadım.');
}

const adamSidePanelLabels=Object.freeze({
  'data-window':['Data window','Veri penceresi'],objects:['Object tree','Nesne ağacı'],
  watchlist:['Watchlist','İzleme listesi'],alerts:['Alerts panel','Alarm paneli'],
  calendar:['Economic calendar','Ekonomik takvim'],'chart-settings':['Chart settings','Grafik ayarları'],
  tables:['Tables','Tablolar'],details:['Chart details','Grafik ayrıntıları']
});
function adamSidePanelProof(panel){
  const dialog=byId('workbench-instrument-panel'),shell=chartPanel.closest('.workbench-shell');
  if(!dialog?.isConnected||dialog.tagName!=='DIALOG'||!shell||
      (panel!=null&&!Object.hasOwn(adamSidePanelLabels,panel)))return null;
  const controls=[...shell.querySelectorAll('.workbench-rail [data-workbench-tool][aria-controls="workbench-instrument-panel"]')];
  const target=panel==null?null:controls.find(control=>control.dataset.workbenchTool===panel);
  if(!controls.length||(panel!=null&&!target))return null;
  const openers=controls.filter(control=>control.getAttribute('aria-expanded')==='true');
  if(openers.length!==Number(dialog.open))return null;
  const opener=openers[0],current=opener?.dataset.workbenchTool??null;
  if(current&&(!Object.hasOwn(adamSidePanelLabels,current)||dialog.hidden||
      !(dialog.matches(':modal')||dialog.parentElement?.matches('#workbench-utility:not([hidden])')&&shell.contains(dialog))))
    return null;
  const workspaceDrawer=Boolean(drawer?.open&&shell.contains(drawer)&&drawer.parentElement?.id==='workbench-utility');
  return {dialog,target,current,opener,parent:dialog.parentElement,workspaceDrawer};
}
function readAdamSidePanelStatus(panel){
  const proof=adamSidePanelProof(panel);
  if(!proof)return phrase('I could not verify which chart side panel is open.',
    'Hangi grafik yan panelinin açık olduğunu doğrulayamadım.');
  const {current,workspaceDrawer}=proof;
  if(!panel&&!current&&workspaceDrawer)return phrase('A workspace drawer is open, not a chart tool panel.',
    'Çalışma alanı çekmecesi açık; grafik araç paneli açık değil.');
  if(!panel)return current?phrase('Open chart side panel: ','Açık grafik yan paneli: ')+phrase(...adamSidePanelLabels[current])+'.':
    phrase('No chart side panel is open.','Açık grafik yan paneli yok.');
  return phrase(...adamSidePanelLabels[panel])+(current===panel?phrase(' is open.',' açık.'):phrase(' is closed.',' kapalı.'));
}
function adamSidePanelCloseScope(panel){
  const proof=adamSidePanelProof(panel);
  return proof?{...proof,chart:objectTreeCurrentKey(chartTabOwner())}:null;
}
function runAdamSidePanelClose(panel,initial){
  const failed=()=>phrase('I could not verify the named panel. I did not close anything.',
    'Adını verdiğin paneli doğrulayamadım. Hiçbir paneli kapatmadım.');
  const scope=adamSidePanelCloseScope(panel);
  if(!initial||!scope||initial.dialog!==scope.dialog||initial.opener!==scope.opener||
      initial.current!==scope.current||initial.parent!==scope.parent||initial.chart!==scope.chart||
      initial.workspaceDrawer!==scope.workspaceDrawer||initial.target!==scope.target||
      typeof workbench?.dismissInstrument!=='function')return failed();
  if(scope.current!==panel){
    if(scope.current)return phrase('Another panel is open: ','Başka bir panel açık: ')+phrase(...adamSidePanelLabels[scope.current])+
      phrase('. I left it open.','. Onu açık bıraktım.');
    return phrase(...adamSidePanelLabels[panel])+phrase(' is already closed.',' zaten kapalı.');
  }
  if(scope.workspaceDrawer)return failed();
  workbench.dismissInstrument();
  const after=adamSidePanelCloseScope(panel);
  if(!after||after.dialog!==scope.dialog||after.chart!==scope.chart||after.current||
      after.workspaceDrawer||after.target!==scope.target||after.target.getAttribute('aria-expanded')!=='false')
    return phrase('I could not verify that only the named panel closed.',
      'Yalnız adı verilen panelin kapandığını doğrulayamadım.');
  return phrase(...adamSidePanelLabels[panel])+phrase(' closed.',' kapatıldı.');
}

function adamReadSavedWatch(){
  try{
    const raw=localStorage.getItem(watchKey),values=raw===null?null:JSON.parse(raw);
    if(Array.isArray(values)&&values.every(value=>typeof value==='string'))return values;
  }catch{}
  return null;
}
function adamWatchMembershipText(name,active){
  const saved=adamReadSavedWatch()?.includes(name);
  const status=name+' · '+(active?phrase('On the current watchlist.','Şu an izleme listesinde.'):
    phrase('Not on the current watchlist.','Şu an izleme listesinde değil.'));
  const storage=saved===undefined?phrase('I could not verify a saved list on this device.',
    'Bu cihazda kayıtlı bir liste doğrulayamadım.'):
    saved===active?(active?phrase('The entry is also saved on this device.','Bu cihazdaki kayıtlı listede de var.'):''):
    phrase('The saved list on this device differs from this session.','Bu cihazdaki kayıtlı liste oturumdaki listeden farklı.');
  return storage?status+'\n'+storage:status;
}

function adamFullscreenExitScope(){
  if(!chartPanel?.isConnected||chartPanel.hidden)return null;
  return {panel:chartPanel,chart:chartTabOwner(),owner:document.fullscreenElement,
    focus:chartPanel.classList.contains('chart-focus'),focusOpen:document.body.classList.contains('chart-focus-open')};
}
async function runAdamFullscreenExit(initial){
  const fail=()=>phrase('I could not verify the chart fullscreen exit.',
    'Grafiğin tam ekrandan çıktığını doğrulayamadım.');
  const scope=adamFullscreenExitScope();
  if(!initial||!scope||Object.keys(scope).some(key=>scope[key]!==initial[key])){
    replyAdam(phrase('The chart or its fullscreen state changed. I left the view unchanged.',
      'Grafik veya tam ekran durumu değişti. Görünüme dokunmadım.'));return;
  }
  if(scope.owner&&scope.owner!==scope.panel){
    replyAdam(phrase('Another element owns fullscreen. I left it unchanged.',
      'Başka bir öğe tam ekranda. Ona dokunmadım.'));return;
  }
  const native=scope.owner===scope.panel;
  if(!native&&!scope.focus&&scope.owner===null&&!scope.focusOpen){
    replyAdam(phrase('The chart is already in its normal view.','Grafik zaten normal görünümde.'));return;
  }
  if(scope.focus!==scope.focusOpen||(native&&scope.focus)||(!native&&!scope.focus)){
    replyAdam(fail());return;
  }
  const pending={};
  chartQuestion=pending;
  try{
    if(native)await document.exitFullscreen();
    else closeChartFocus();
  }catch{
    if(chartQuestion===pending&&chartReadingDock?.isOpen())replyAdam(fail());
    return;
  }
  if(chartQuestion!==pending||!chartReadingDock?.isOpen())return;
  const after=adamFullscreenExitScope();
  if(!after||after.panel!==scope.panel||after.chart!==scope.chart||after.owner||after.focus||after.focusOpen||
     (native&&after.owner!==null)){
    replyAdam(fail());return;
  }
  replyAdam(native?phrase('The chart left fullscreen.','Grafik tam ekrandan çıktı.'):
    phrase('The chart left its in-page focus view.','Grafik sayfa içindeki odak görünümünden çıktı.'));
}

function adamWideChartScope(){
  const grid=byId('terminal-grid'),button=byId('chart-wide');
  if(!chartPanel?.isConnected||chartPanel.hidden||!grid?.isConnected||!button?.isConnected||
     grid.classList.contains('chart-wide')!==wideChart||button.getAttribute('aria-pressed')!==String(wideChart))return null;
  return {grid,button,chart:chartTabOwner(),value:wideChart,height:chartHeight,
    fullscreen:document.fullscreenElement,focus:chartPanel.classList.contains('chart-focus')};
}
function runAdamWideChartEdit(value,initial){
  const before=adamWideChartScope();
  if(typeof value!=='boolean'||!initial||!before||Object.keys(before).some(key=>before[key]!==initial[key])||
     before.fullscreen||before.focus||before.button.disabled||before.button.getAttribute('aria-disabled')==='true')
    return phrase('I could not verify the normal chart and its wide layout control. I left the setting unchanged.',
      'Normal grafik görünümünü ve geniş görünüm düğmesini doğrulayamadım. Ayara dokunmadım.');
  if(before.value===value)return value?
    phrase('Wide chart view was already on.','Geniş grafik görünümü zaten açıktı.'):
    phrase('Wide chart view was already off.','Geniş grafik görünümü zaten kapalıydı.');
  before.button.click();
  const after=adamWideChartScope();
  if(!after||after.value!==value||Object.keys(before).some(key=>key!=='value'&&before[key]!==after[key]))
    return phrase('I could not verify the wide layout change on the same chart.',
      'Geniş görünüm değişikliğini aynı grafikte doğrulayamadım.');
  let saved=false;
  try{
    const record=JSON.parse(localStorage.getItem(chartDisplayKey));
    saved=record?.wide===value&&record.height===after.height;
  }catch{}
  const result=value?phrase('Wide chart view is now on.','Geniş grafik görünümünü açtım.'):
    phrase('Wide chart view is now off.','Geniş grafik görünümünü kapattım.');
  return saved?result:result+' '+phrase('I could not verify that the setting was saved.',
    'Ayarın bu tarayıcıya kaydedildiğini doğrulayamadım.');
}

function adamChartHeightProof(){
  const label=byId('chart-size');
  if(!chartPanel?.isConnected||chartPanel.hidden||!stage?.isConnected||!chartPanel.contains(stage)||
     !label?.isConnected||pairWorkspace?.isOpen()||getComputedStyle(stage).visibility!=='visible')return null;
  const rect=stage.getBoundingClientRect(),height=Math.round(rect.height);
  if(!Number.isSafeInteger(height)||height<=0||!Number.isFinite(rect.width)||rect.width<=0)return null;
  const fitted=chartPanel.classList.contains('compact-chart-focus');
  if(label.textContent.trim()!==height+' px'+(fitted?phrase(' · fit to screen',' · ekrana sığdırıldı'):''))return null;
  const configured=Number.isFinite(chartHeight)&&chartPanel.classList.contains('custom-height')&&
    chartPanel.style.getPropertyValue('--chart-height')===chartHeight+'px'?chartHeight:null;
  return {height,fitted,configured};
}
function adamChartHeightScope(){
  const proof=adamChartHeightProof();
  if(!proof||!adamWideChartScope()||proof.fitted||proof.configured!==chartHeight||document.fullscreenElement||
     chartPanel.classList.contains('chart-focus')||resizeDrag)return null;
  return {...proof,chart:chartTabOwner(),wide:wideChart,panel:chartPanel,stage};
}
function runAdamChartHeightEdit(value,initial){
  const auto=value===null;
  if(!auto&&(!Number.isInteger(value)||value<minChartHeight||value>maxChartHeight))
    return phrase('Use a whole chart height between ','Grafik yüksekliği için tam sayı aralığı: ')+
      minChartHeight+'–'+maxChartHeight+phrase(' CSS px. Nothing changed.',' CSS piksel. Ayara dokunmadım.');
  const before=adamChartHeightScope();
  if(!initial||!before||Object.keys(before).some(key=>before[key]!==initial[key]))
    return phrase('I could not verify the same chart and height control. Nothing changed.',
      'Aynı grafik ve yükseklik ayarını doğrulayamadım. Ayara dokunmadım.');
  if(before.configured===value&&(!auto||!chartPanel.classList.contains('mw-sized')))
    return auto?phrase('Chart height was already automatic.','Grafik yüksekliği zaten otomatik.')+
      adamRenderedHeightSuffix(before):phrase('The height setting was already ','Yükseklik ayarı zaten ')+value+
      phrase(' CSS px.',' CSS piksel.')+adamRenderedHeightSuffix(before);
  if(auto){
    // The existing display reset also clears wide mode; this command changes height only.
    chartPanel.classList.remove('mw-sized');
    chartHeight=null;
    persistChartDisplay();
    renderChartDisplay();
  }else setChartHeight(value);
  const after=adamChartHeightScope();
  if(!after||after.chart!==before.chart||after.panel!==before.panel||after.stage!==before.stage||
     after.wide!==before.wide||after.configured!==value||
     auto&&(chartPanel.classList.contains('mw-sized')||chartPanel.classList.contains('custom-height')||
       chartPanel.style.getPropertyValue('--chart-height')!==''))
    return phrase('I could not verify the height change on the same chart.',
      'Yükseklik değişikliğini aynı grafikte doğrulayamadım.');
  const result=(auto?phrase('Chart height is now automatic. Wide layout stayed unchanged.',
    'Grafik yüksekliğini otomatiğe aldım. Geniş görünüm ayarı değişmedi.'):
    phrase('I set chart height to ','Grafik yüksekliği ayarını ')+value+
      phrase(' CSS px.',' CSS piksel yaptım.'))+adamRenderedHeightSuffix(after);
  let saved=false;
  try{
    const record=JSON.parse(localStorage.getItem(chartDisplayKey));
    saved=record?.height===value&&record.wide===after.wide;
  }catch{}
  return saved?result:result+' '+phrase('I could not verify that the setting was saved.',
    'Ayarın bu tarayıcıya kaydedildiğini doğrulayamadım.');
}
function adamRenderedHeightSuffix(proof){
  return proof.height===proof.configured?'':' '+phrase('The rendered area measures ','Ekrandaki grafik alanı: ')+
    proof.height+phrase(' CSS px.',' CSS piksel.');
}

function adamReplaySpeedScope(){
  if(view!=='bars'||state!=='ready'||bars.length<13||pairWorkspace?.isOpen()||
     !['biquote','Kraken','CSV'].includes(source)||String(byId('lens')?.value)!==String(loadedInterval))return null;
  const controls=byId('replay'),select=byId('replay-speed'),slider=byId('replay-position'),play=byId('replay-play');
  const cursor=replayEnd??bars.length,playing=replayTimer!==null;
  if(!controls?.isConnected||controls.hidden||!controls.contains(select)||!controls.contains(slider)||!controls.contains(play)||
     select.tagName!=='SELECT'||select.disabled||select.multiple||play.getAttribute('aria-pressed')!==String(playing)||
     !Number.isInteger(cursor)||cursor<12||cursor>bars.length||
     Number(slider.value)!==cursor||Number(slider.max)!==bars.length||
     (playing&&(replayEnd===null||cursor===bars.length)))return null;
  return {select,controls,slider,play,cursor,playing,replayEnd,data:bars,length:bars.length,
    chart:chartTabOwner(),source,option:select.selectedOptions[0]};
}
function adamReplaySpeedOptions(select){
  const bySpeed=new Map();
  for(const option of select.options){
    const ms=Number(option.value);
    if(!/^[1-9]\d{0,9}$/.test(option.value)||ms>2147483647||option.disabled||option.hidden||
       option.parentElement?.disabled||option.parentElement?.hidden||!option.label.trim())continue;
    if(bySpeed.has(ms))bySpeed.set(ms,null);
    else bySpeed.set(ms,option);
  }
  return new Map([...bySpeed].filter(([,option])=>option));
}
function adamReplaySeconds(ms){
  return new Intl.NumberFormat(phrase('en-GB','tr-TR'),{maximumFractionDigits:3}).format(ms/1000);
}
function runAdamReplaySpeedEdit(ms,initial){
  const before=adamReplaySpeedScope();
  if(!initial||!before||Object.keys(before).some(key=>before[key]!==initial[key]))
    return phrase('I could not verify replay on the same chart. The speed did not change.',
      'Aynı grafikte mum tekrarını doğrulayamadım. Hıza dokunmadım.');
  if(before.playing)return phrase('Pause replay before changing speed in chat.',
    'Sohbetten hızı değiştirmeden önce mum tekrarını duraklat.');
  const target=adamReplaySpeedOptions(before.select).get(ms);
  if(!target)return phrase(
    'That speed is not a unique enabled option in replay. The speed did not change.',
    'Bu süre, mum tekrarında tek ve etkin bir hız seçeneği değil. Hıza dokunmadım.');
  const same=target===before.option;
  if(!same){
    before.select.selectedIndex=target.index;
    // Native speed changes cannot restart replay when its timer is stopped.
    before.select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  const after=adamReplaySpeedScope();
  if(!after||after.option!==target||Object.keys(before).some(key=>key!=='option'&&before[key]!==after[key]))
    return phrase('I could not verify the new speed at the same replay position.',
      'Yeni hızı aynı tekrar konumunda doğrulayamadım.');
  const seconds=adamReplaySeconds(ms);
  return (same?phrase('Replay speed was already set to ','Mum tekrarının hız ayarı zaten '):
    phrase('Replay speed setting: ','Mum tekrarı hız ayarı: '))+seconds+phrase(' s per candle.',' sn/mum.');
}

function adamLoadedEdgeScope(){
  if(view!=='bars'||state!=='ready'||!bars.length||!['biquote','Kraken','CSV'].includes(source)||
     String(byId('lens')?.value)!==String(loadedInterval)||replayEnd!==null||replayTimer!==null||
     pairWorkspace?.isOpen()||byId('pair-compare')?.open||marketDrawings.get().mode)return null;
  const window=chartWindow(),target=maximumOffset(),expectedFirst=Math.max(0,bars.length-chartOffset-window)+(chartFrame?.rightSlots??0);
  const oldest=bars[0]?.[0],newest=bars.at(-1)?.[0],frame=chartFrame;
  if(!Number.isSafeInteger(window)||window<1||!Number.isSafeInteger(target)||target<0||
     !Number.isSafeInteger(chartOffset)||chartOffset<0||chartOffset>target||
     !Number.isSafeInteger(oldest)||oldest<=0||oldest>Math.floor(Date.now()/1000)||
     !Number.isSafeInteger(newest)||newest<oldest||newest>Math.floor(Date.now()/1000)||
     !frame?.count||frame.first!==expectedFirst||frame.times?.[0]!==bars[expectedFirst]?.[0]||
     frame.scaleScope!==adamPriceScaleScope())return null;
  return {window,target,offset:chartOffset,oldest,newest,owner:chartTabOwner(),source,data:bars,length:bars.length,
    manual:manualPriceRange};
}
function runAdamLoadedEdge(initial,newest=false){
  const refused=()=>phrase('I could not verify the loaded chart window. I did not move it.',
    'Yüklü grafik penceresini doğrulayamadım. Grafiği kaydırmadım.');
  const same=(a,b,ignoreOffset=false)=>a&&b&&Object.keys(a).every(key=>ignoreOffset&&key==='offset'||a[key]===b[key]);
  const before=adamLoadedEdgeScope();
  if(!same(initial,before))return refused();
  if(!chartReadingDock.showChart({protectDraft:true})||!same(before,adamLoadedEdgeScope()))return refused();
  const target=newest?0:before.target,already=before.offset===target;
  if(!already)moveChart(target);
  const after=adamLoadedEdgeScope();
  const atEdge=newest?
    Number.isSafeInteger(chartFrame?.closedCount)&&chartFrame.closedCount>0&&
      chartFrame.times?.[chartFrame.closedCount-1]===before.newest:
    chartFrame?.first===0&&chartFrame.times?.[0]===before.oldest;
  if(!same(before,after,true)||after.offset!==target||!atEdge)
    return newest?phrase('I could not verify the latest loaded candle in the resulting window.',
      'Sonuçtaki grafik penceresinde en son yüklü mumu doğrulayamadım.'):
      phrase('I could not verify the oldest loaded candle in the resulting window.',
        'Sonuçtaki grafik penceresinde en eski yüklü mumu doğrulayamadım.');
  if(newest)return (already?phrase('The window already shows the latest loaded candle: ',
    'Grafik penceresi zaten en son yüklü mumu gösteriyor: '):
    phrase('I moved the window to the latest loaded candle: ','Grafik penceresini en son yüklü muma kaydırdım: '))+
    timeLabel(before.newest)+phrase('. Data freshness was not checked.','. Verinin güncelliği kontrol edilmedi.');
  return (already?phrase('The window already starts at the oldest loaded candle: ',
    'Grafik penceresi zaten en eski yüklü mumdan başlıyor: '):
    phrase('I moved the window to the oldest loaded candle: ','Grafik penceresini en eski yüklü muma kaydırdım: '))+
    timeLabel(before.oldest)+'.';
}

function adamVerifiedClosedChartWindow(frame){
  if(view!=='bars'||state!=='ready'||!frame||pairWorkspace?.isOpen()||
    String(byId('lens')?.value)!==String(loadedInterval)||frame.scaleScope!==adamPriceScaleScope())return null;
  const end=replayEnd??bars.length,window=chartWindow();
  if(byId('pair-compare')?.open||!['biquote','Kraken','CSV'].includes(source)||
    frame.manualScale!==Boolean(manualPriceRange)||
    (manualPriceRange&&(frame.min!==manualPriceRange.min||frame.max!==manualPriceRange.max))||
    !Number.isSafeInteger(end)||end<1||end>bars.length||!Number.isSafeInteger(window)||window<1||
    !Number.isSafeInteger(chartOffset)||chartOffset<0||chartOffset>=end)return null;
  const last=end-chartOffset,slots=frame.rightSlots??0;
  if(!Number.isSafeInteger(slots)||slots<0||slots>Math.floor(Math.min(last,window)*.35)||(slots&&(replayEnd!==null||chartOffset)))return null;
  const first=Math.max(0,last-window)+slots,now=Math.floor(Date.now()/1000);
  if(frame.first!==first||frame.closedCount!==last-first||frame.times?.length!==frame.count||
    frame.count<frame.closedCount||frame.count>frame.closedCount+1||
    ((replayEnd!==null||chartOffset>0)&&frame.count!==frame.closedCount))return null;
  let previous=0;
  for(let i=0;i<frame.count;i++){
    const time=frame.times[i];
    if(!Number.isSafeInteger(time)||time<=previous||time>now||time>8.64e12||
      (i<frame.closedCount&&time!==bars[first+i]?.[0]))return null;
    previous=time;
  }
  return {first,last,capacity:window};
}

function adamRelativePanScope(){
  const edge=adamLoadedEdgeScope();
  if(!edge||!adamVerifiedClosedChartWindow(chartFrame))return null;
  return {...edge,request,chartType,interval:loadedInterval};
}
function adamHorizontalResetScope(){
  const scope=adamRelativePanScope();
  const control=byId('zoom'),preset=Number(control?.value),drawings=marketDrawings.get();
  if(!scope||!control||control.disabled||!Number.isSafeInteger(preset)||preset<1||
    (manualChartWindow!==null&&manualChartWindow!==scope.window)||
    (manualChartWindow===null&&preset!==scope.window))return null;
  return {...scope,control,preset,override:manualChartWindow,ink:JSON.stringify(drawings.items),
    drawingScope:drawings.scope,drawingsHidden:drawings.hidden};
}
function adamHorizontalZoomLimits(scope){
  const loaded=Math.min(9999,scope.length);
  return {min:Math.min(10,loaded),loaded,max:Math.min(loaded,scope.length-scope.offset)};
}
function runAdamHorizontalZoom(initial,action){
  const resetting=action?.id==='chart-horizontal-reset',setting=action?.id==='chart-horizontal-set';
  const refused=()=>resetting?phrase('I could not verify the selected horizontal zoom. I did not reset it.',
    'Seçili yatay yakınlaştırmayı doğrulayamadım. Sıfırlamadım.'):
    phrase('I could not verify the horizontal zoom. I did not change it.',
      'Yatay yakınlaştırmayı doğrulayamadım. Değiştirmedim.');
  const same=(a,b,after=false)=>a&&b&&Object.keys(a).every(key=>
    (after&&['window','target','override'].includes(key))||a[key]===b[key]);
  const before=adamHorizontalResetScope();
  if((!resetting&&!setting)||!same(initial,before))return refused();
  const wanted=resetting?before.preset:action.count,{min,loaded,max}=adamHorizontalZoomLimits(before);
  if(setting&&(!Number.isSafeInteger(wanted)||wanted<min||wanted>loaded))return phrase(
    'That candle count is outside the supported range for the loaded chart: ',
    'Bu mum sayısı yüklü grafiğin izin verdiği aralığın dışında: ')+min+'–'+loaded+phrase(' candles.',' mum.');
  if(resetting&&before.override===null)return phrase('The chart already uses the selected horizontal preset: ',
    'Grafik zaten seçili yatay ayarı kullanıyor: ')+wanted+phrase(' candles.',' mum.');
  if(setting&&before.window===wanted)return phrase('Horizontal zoom already uses ',
    'Yatay yakınlaştırma zaten ')+wanted+phrase(' candles.',' mum.');
  if(resetting?before.offset>Math.max(0,before.length-wanted):wanted>max)return resetting?phrase(
    'The selected zoom would shift the chart position. I did not reset it.',
    'Seçili yakınlaştırma grafiğin konumunu kaydırır. Sıfırlamadım.'):
    phrase('That candle count would shift the chart position. I did not change the zoom.',
      'Bu mum sayısı grafiğin konumunu kaydırır. Yakınlaştırmayı değiştirmedim.');
  if(!chartReadingDock.showChart({protectDraft:true})||!same(before,adamHorizontalResetScope()))return refused();
  const oldFrame=chartFrame,override=resetting?null:wanted;
  manualChartWindow=override;
  changeZoom();
  const after=adamHorizontalResetScope();
  if(!same(before,after,true)||chartFrame===oldFrame||after.override!==override||after.window!==wanted)
    return phrase('I could not verify horizontal zoom after applying the command.',
      'Komuttan sonra yatay yakınlaştırmayı doğrulayamadım.');
  return (resetting?phrase('Only horizontal zoom returned to the selected preset: ',
    'Yalnız yatay yakınlaştırma seçili ayara döndü: '):
    phrase('Only horizontal zoom changed: ','Yalnız yatay yakınlaştırma değişti: '))+wanted+phrase(' candles.',' mum.');
}
function adamPriceAxisEditScope(){
  const scope=adamHorizontalResetScope(),frame=chartFrame;
  if(!scope||!Number.isFinite(frame.min)||!Number.isFinite(frame.max)||frame.max<=frame.min||
    !(frame.right>frame.left)||!(frame.bottom>frame.top))return null;
  return {...scope,min:frame.min,max:frame.max};
}
function runAdamPriceAxisEdit(action,initial){
  const refused=()=>phrase('I could not verify this chart and its price axis. Nothing changed.',
    'Grafiği ve fiyat eksenini doğrulayamadım. Değişiklik yapmadım.');
  const same=(a,b,after=false)=>a&&b&&Object.keys(a).every(key=>
    (after&&['min','max','manual'].includes(key))||a[key]===b[key]);
  const before=adamPriceAxisEditScope(),min=action?.min,max=action?.max;
  if(!same(initial,before)||!Number.isFinite(min)||!Number.isFinite(max)||min>=max)return refused();
  if(before.manual&&min===before.min&&max===before.max)return phrase(
    'The manual price axis already uses those exact bounds.','Elle ayarlı fiyat ekseni zaten bu sınırları kullanıyor.');
  const span=max-min,center=(max+min)/2;
  if(max<=before.min||min>=before.max||span<Math.max(Math.abs(center)*1e-8,1e-10)||
    span>Math.max((before.max-before.min)*5,Math.abs(center)*20))
    return phrase('Those price bounds do not fit the current chart view. I did not change the axis.',
      'Bu fiyat sınırları mevcut grafik görünümüne uygun değil. Ekseni değiştirmedim.');
  if(!chartReadingDock.showChart({protectDraft:true})||!same(before,adamPriceAxisEditScope()))return refused();
  const oldFrame=chartFrame;
  setChartPriceRange({min,max});
  const after=adamPriceAxisEditScope();
  if(!same(before,after,true)||chartFrame===oldFrame||after.manual?.min!==min||after.manual?.max!==max||
    after.min!==min||after.max!==max)return phrase('I could not verify those bounds after setting them.',
      'Ayarlamadan sonra bu fiyat sınırlarını doğrulayamadım.');
  const symbol=currentSymbol()[0];
  const low=priceText(min,symbol),high=priceText(max,symbol);
  return phrase('Only the price axis changed: ','Yalnız fiyat ekseni değişti: ')+
    (low===high?String(min)+' → '+String(max):low+' → '+high)+'.';
}

function runAdamRelativePan(action,initial){
  const refused=()=>phrase('I could not verify a single loaded chart for that move. I did not pan.',
    'Kaydırma için tek bir yüklü grafiği doğrulayamadım. Grafiği kaydırmadım.');
  const same=(a,b,after=false)=>a&&b&&Object.keys(a).every(key=>(after&&key==='offset')||a[key]===b[key]);
  const before=adamRelativePanScope(),count=action?.count,earlier=action?.earlier;
  if(!same(initial,before)||!Number.isInteger(count)||count<1||count>999||typeof earlier!=='boolean')return refused();
  const next=before.offset+(earlier?count:-count);
  if(next<0||next>before.target)return phrase(
    'That move would go past the loaded candles. I did not pan.',
    'Bu kaydırma yüklü mumların dışına çıkar. Grafiği kaydırmadım.');
  const end=before.length-next,index=end-1,wanted=before.data[index],stamp=wanted?.[0];
  if(!Number.isSafeInteger(stamp)||stamp<=0||stamp>Math.floor(Date.now()/1000)||stamp>8.64e12)return refused();
  if(!chartReadingDock.showChart({protectDraft:true})||!same(before,adamRelativePanScope())||
    bars[index]!==wanted||wanted[0]!==stamp)return refused();
  moveChart(next);
  const after=adamRelativePanScope();
  if(!same(before,after,true)||after.offset!==next||bars[index]!==wanted||
    chartFrame.times[chartFrame.closedCount-1]!==stamp)
    return phrase('I could not verify that the requested pan landed at the right candle.',
      'Kaydırmanın istenen muma ulaştığını doğrulayamadım.');
  return phrase('I panned the chart ','Grafiği ')+count+
    (earlier?phrase(' candles back.',' mum geriye kaydırdım.'):phrase(' candles forward.',' mum ileriye kaydırdım.'))+
    phrase(' Last closed candle in view: ',' Penceredeki son kapanmış mum: ')+timeLabel(stamp)+'.';
}
function adamVerifyClosedTape(end,visit){
  const now=Math.floor(Date.now()/1000);
  let previous=0;
  for(let i=0;i<end;i++){
    const row=bars[i],time=row?.[0];
    if(!Number.isSafeInteger(time)||time<=previous||time>now||time>8.64e12||visit(row,i)===false)return false;
    previous=time;
  }
  return true;
}
function adamValidClosedOhlc(row){
  const [,open,high,low,close]=row;
  return [open,high,low,close].every(Number.isFinite)&&high>=Math.max(open,close)&&low<=Math.min(open,close);
}
function adamUtcTapeScope(){
  const symbol=currentSymbol()[0],interval=String(loadedInterval),end=replayEnd??bars.length;
  if(view!=='bars'||state!=='ready'||pairWorkspace?.isOpen()||byId('pair-compare')?.open||
    !symbol||!['biquote','Kraken','CSV'].includes(source)||String(byId('lens')?.value)!==interval||
    !/^\d+$/.test(interval)||Number(interval)<=0||!Number.isSafeInteger(end)||end<1||end>bars.length)return null;
  return {symbol,interval,end};
}
function adamClosedCandleAt(stamp,end){
  let rowAt=null,index=-1;
  if(!adamVerifyClosedTape(end,(row,i)=>{if(row[0]===stamp){rowAt=row;index=i;}}))return {kind:'invalid'};
  if(!rowAt)return {kind:'missing'};
  const [,open,high,low,close]=rowAt;
  if(!adamValidClosedOhlc(rowAt))return {kind:'invalid'};
  return {kind:'exact',index,row:rowAt,ohlc:JSON.stringify([open,high,low,close])};
}
function adamUtcPanScope(action){
  if(action?.id!=='closed-candle-utc-pan'||!Number.isSafeInteger(action.stamp)||action.stamp<=0)return null;
  const scope=adamRelativePanScope();
  return scope?{...scope,...adamClosedCandleAt(action.stamp,scope.length),stamp:action.stamp}:null;
}
function runAdamUtcPan(action,initial){
  const refused=()=>phrase('I could not verify that candle on a single loaded chart. I did not pan.',
    'Tek bir yüklü grafikte bu mumu doğrulayamadım. Grafiği kaydırmadım.');
  const same=(a,b,after=false)=>a&&b&&Object.keys(a).every(key=>(after&&key==='offset')||a[key]===b[key]);
  const before=adamUtcPanScope(action);
  if(!same(initial,before)||before.kind==='invalid')return refused();
  if(before.kind==='missing')return phrase(
    'No loaded closed candle opens at that exact UTC time. I did not pan.',
    'Bu UTC saatinde açılan yüklü ve kapanmış bir mum yok. Grafiği kaydırmadım.');
  const {first,last}=adamVerifiedClosedChartWindow(chartFrame);
  const already=before.index>=first&&before.index<last;
  const next=already?before.offset:Math.max(0,Math.min(before.target,
    before.length-before.index-1-Math.floor(before.window/2)));
  if(!chartReadingDock.showChart({protectDraft:true})||!same(before,adamUtcPanScope(action)))return refused();
  if(!already)moveChart(next);
  const after=adamUtcPanScope(action),relative=before.index-(chartFrame?.first??Infinity);
  if(!same(before,after,true)||after.offset!==next||relative<0||relative>=chartFrame.closedCount||
    chartFrame.times[relative]!==before.stamp)return phrase(
      'I could not verify that exact candle in the resulting time window.',
      'Sonuçtaki zaman penceresinde tam bu mumu doğrulayamadım.');
  return (already?phrase('That candle is already in the chart time window: ','Bu mum zaten grafiğin zaman penceresinde: '):
    phrase('I panned the time window to the candle that opened at ','Grafiğin zaman penceresini şu mum açılışına kaydırdım: '))+
    timeLabel(before.stamp)+'.';
}

function adamVerifiedDrawingSelection(){
  if(view!=='bars'||state!=='ready'||!bars.length||!drawingTools||replayEnd!==null||pairWorkspace?.isOpen()||
    byId('pair-compare')?.open||String(byId('lens')?.value)!==String(loadedInterval)||
    !chartFrame?.times?.length||chartFrame.scaleScope!==adamPriceScaleScope())return null;
  const scope=marketDrawingScope({kind:view,status:state,source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker});
  const drawing=marketDrawings.get();
  const tool=drawing?.mode?chartObjects.find(({id})=>id===drawing.mode):null;
  if(!scope||drawing?.scope!==scope||!Array.isArray(drawing.anchors)||!Array.isArray(drawing.items)||
    (drawing.mode?!tool||drawing.anchors.length>=tool.points:drawing.anchors.length>0)||
    drawing.anchors.some(point=>!Number.isFinite(point?.time)||!Number.isFinite(point?.price))||
    chart.classList.contains('drawing-cursor')!==Boolean(drawing.mode))return null;
  return {owner:objectTreeCurrentKey(scope),mode:drawing.mode,used:drawing.anchors.length,
    anchors:JSON.stringify(drawing.anchors),prefix:JSON.stringify(drawing.anchors.slice(0,-1)),
    ink:JSON.stringify([drawing.hidden,drawing.items])};
}

function adamAppearanceEditSnapshot(){
  if(view!=='bars'||state!=='ready'||!bars.length||marketDrawings.get().mode||pairWorkspace?.isOpen()||
    byId('pair-compare')?.open||String(byId('lens')?.value)!==String(loadedInterval))return null;
  const prefs=appearancePrefs.read();
  if(!Object.keys(prefs).every(key=>chartAppearance?.[key]===prefs[key]))return null;
  return {owner:objectTreeCurrentKey(adamPriceScaleScope()),prefs};
}

function runAdamWorkspace(action){
  const {id}=action;
  if(id==='recent-closed-candle-list'&&action.assumeClosed===true){
    const result=runAdamWorkspace({...action,assumeClosed:false});
    return phrase('This query uses closed candles only; the forming candle is excluded.',
      'Bu sorguda yalnızca kapanmış mumlar esas alınır; oluşan mum hariç.')+'\n'+result;
  }
  const no=()=>phrase('That control is unavailable in this view.','Bu görünümde ilgili araç kullanılamıyor.');
  const reply=name=>phrase('Chart · ','Grafik · ')+name;
  const show=()=>chartReadingDock.showChart({protectDraft:true});
  if(id==='paired-chart-close'){
    if(!pairWorkspace?.isOpen())return phrase('The side-by-side chart is already closed.',
      'Yan yana eş grafik zaten kapalı.');
    const pane=byId('pair-workspace'),details=byId('pair-compare');
    if(!pane||pane.hidden||!details?.open||!pane.contains(details)||
      typeof pairWorkspace.dismiss!=='function')return no();
    const owner=()=>objectTreeCurrentKey(adamPriceScaleScope());
    const before=owner();
    pairWorkspace.dismiss();
    if(pairWorkspace.isOpen()||!pane.hidden||details.open||pane.contains(details)||owner()!==before)
      return phrase('I could not verify that only the paired chart was closed.',
        'Yalnızca eş grafiğin kapandığını doğrulayamadım.');
    return phrase('I closed the paired chart. The main chart stayed open.',
      'Eş grafiği kapattım. Ana grafik açık kaldı.');
  }
  if(['paired-chart-status','paired-chart-diagnosis','paired-chart-count','paired-chart-sources','paired-chart-alignment'].includes(id)){
    if(!pairWorkspace?.isOpen())return phrase('No paired chart is open side by side.','Yan yana eş grafik açık değil.');
    const proof=adamRenderedPair,content=byId('pair-content');
    if(id==='paired-chart-diagnosis'||id==='paired-chart-count'){
      const block=adamPairBlock;
      if(block&&byId('pair-compare')?.open&&content&&content.hidden===(block.reason!=='renderer-starting')&&
        block.owner===objectTreeCurrentKey(adamPriceScaleScope())&&block.choice===pairChoice&&block.state===state&&
        block.offline===(navigator.onLine===false)&&String(byId('lens')?.value)===String(loadedInterval)){
        const messages={
          offline:['The browser is offline and there are no saved comparison candles to display.',
            'Tarayıcı çevrimdışı ve gösterilebilecek kayıtlı eş grafik mumu yok.'],
          market:['A market chart is needed; this view does not have one.',
            'Eş grafik için piyasa grafiği gerekiyor; bu görünümde piyasa grafiği yok.'],
          'main-loading':['The main chart is still loading.','Ana grafik hâlâ yükleniyor.'],
          'main-unavailable':['The main chart is unavailable.','Ana grafik şu an kullanılamıyor.'],
          'peer-not-loaded':['The comparison candles have not been loaded.','Eş grafik mumları henüz yüklenmemiş.'],
          'peer-loading':['The comparison candles are still loading.','Eş grafik mumları hâlâ yükleniyor.'],
          'peer-unavailable':['The comparison candle data is unavailable.','Eş grafik mum verisine ulaşılamadı.'],
          'not-aligned':['Matching candles: '+block.matched+'/12 minimum.','Eşleşen mum: '+block.matched+'; en az 12 gerekiyor.'],
          'renderer-error':['The comparison chart could not be opened.','Karşılaştırma grafiği açılamadı.'],
          'renderer-starting':['The comparison chart is still opening.','Karşılaştırma grafiği hâlâ açılıyor.']
        };
        if(id==='paired-chart-count'&&block.reason==='not-aligned'&&Number.isInteger(block.matched))
          return phrase('Matching candles: ','Eşleşen mum: ')+block.matched+phrase(
            '. The comparison needs at least 12 to display.','. Karşılaştırmanın gösterilmesi için en az 12 gerekiyor.');
        if(id==='paired-chart-diagnosis'&&Object.hasOwn(messages,block.reason))return phrase(...messages[block.reason]);
      }
    }
    if(!proof||view!=='bars'||state!=='ready'||!bars.length||
      !byId('pair-compare')?.open||!content||content.hidden||
      String(byId('lens')?.value)!==String(loadedInterval)||proof.interval!==String(loadedInterval)||
      proof.owner!==objectTreeCurrentKey(adamPriceScaleScope())||proof.choice!==pairChoice||
      proof.name!==currentSymbol()[0]||!proof.peer||proof.peer===proof.name||
      byId('pair-left-name')?.textContent!==proof.name||byId('pair-right-name')?.textContent!==proof.peer)
      return phrase('The comparison is open, but I could not verify both displayed charts.',
        'Karşılaştırma açık, ama görüntülenen iki grafiği doğrulayamadım.');
    if(id==='paired-chart-alignment'){
      const panel=byId('pair-compare'),pane=byId('pair-workspace');
      if(panel?.dataset.inlinePair!=='true'||!pane||pane.hidden||!pane.contains(panel)||
        !Number.isInteger(proof.matched)||proof.matched<12)
        return phrase('I could not verify side-by-side alignment.','Yan yana grafiklerin hizasını doğrulayamadım.');
      return phrase(
        'The comparison matches candles with the same opening time. The main chart and the side chart pan and zoom independently, so their visible positions may differ.',
        'Karşılaştırma aynı açılış zamanına sahip mumları eşleştiriyor. Ana grafik ile eş grafik ayrı ayrı kayar ve yakınlaşır; ekrandaki konumları farklı olabilir.');
    }
    if(id==='paired-chart-sources'){
      const known=value=>value==='Kraken'||value==='Biquote';
      const left=known(proof.leftSource)?proof.leftSource:null,right=known(proof.rightSource)?proof.rightSource:null;
      const unknown=phrase('unverified','doğrulanamadı');
      const relation=left&&right?(left===right?phrase('Both use the same data source.','İkisi aynı veri kaynağını kullanıyor.'):
        phrase('They use different data sources.','Veri kaynakları farklı.')):
        phrase('I could not verify whether the sources are the same.','Kaynakların aynı olup olmadığını doğrulayamadım.');
      return [
        phrase('Main chart: ','Ana grafik: ')+proof.name+' · '+(left??unknown),
        phrase('Paired chart: ','Eş grafik: ')+proof.peer+' · '+(right??unknown),relation
      ].join('\n');
    }
    if(id==='paired-chart-count'){
      if(!Number.isInteger(proof.matched)||proof.matched<12||!Number.isInteger(proof.gaps)||
        proof.gaps<0||proof.gaps>=proof.matched)return no();
      const start=new Date(proof.first*1000),end=new Date(proof.last*1000);
      if(!Number.isFinite(start.valueOf())||!Number.isFinite(end.valueOf())||start>=end)return no();
      const utc=date=>date.toISOString().slice(0,16).replace('T',' ');
      return phrase('Matching candles loaded in the comparison: ','Karşılaştırmaya yüklenen eşleşen mum: ')+proof.matched+
        '\n'+phrase('Candle openings (UTC): ','Mum açılışları (UTC): ')+utc(start)+' → '+utc(end)+
        (proof.gaps?'\n'+phrase('Gaps between matching candles: ','Eşleşen mumlar arasındaki boşluk: ')+proof.gaps:'');
    }
    if(id==='paired-chart-diagnosis')return phrase(
      'Both charts are shown now. I cannot verify why the previous attempt failed.',
      'İki grafik de şu anda görünüyor. Önceki denemede ne olduğunu doğrulayamıyorum.');
    return phrase('Side-by-side charts: ','Yan yana açık grafikler: ')+proof.name+' / '+proof.peer+' · '+
      proof.interval+phrase(' min',' dk');
  }
  if(id==='manual-drawing-lock-status'||id==='manual-drawing-hidden-status'){
    const scope=objectTreeScope(),state=marketDrawings.get();
    const unavailable=()=>phrase('I could not verify manual drawings for the current chart.',
      'Etkin grafiğin manuel çizimlerini doğrulayamadım.');
    if(!scope||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state.scope!==scope||typeof state.hidden!=='boolean'||!Array.isArray(state.items))return unavailable();
    const rows=marketDrawings.treeItems(scope),names=rows.map(row=>chartObjects.find(tool=>tool.id===row.kind));
    if(rows.length!==state.items.length||names.some(name=>!name)||
      rows.some(row=>typeof row.visible!=='boolean'||row.locked!==state.hidden||(row.locked&&row.visible)))return unavailable();
    if(id==='manual-drawing-hidden-status'){
      const hidden=names.filter((_,index)=>!rows[index].visible);
      if(!hidden.length)return phrase('No completed manual drawings are hidden on this chart.',
        'Bu grafikte gizli tamamlanmış manuel çizim yok.');
      return [state.hidden?phrase('All completed manual drawings are hidden by the chart-wide setting.',
        'Tamamlanmış manuel çizimlerin tümü toplu ayar nedeniyle gizli.'):
        phrase('Individually hidden manual drawings: ','Tek tek gizlenen manuel çizimler: ')+hidden.length+' / '+rows.length,
        ...hidden.map((name,index)=>(index+1)+'. '+phrase(name.en,name.tr)),
        phrase('No visibility was changed.','Çizimlerin görünürlüğü değiştirilmedi.')].join('\n');
    }
    if(!state.hidden||!rows.length)return phrase('No manual drawing has its visibility control locked on this chart.',
      'Bu grafikte görünürlük denetimi kilitli manuel çizim yok.');
    return [phrase('The chart-wide hide setting is on. Individual visibility controls are locked:',
      'Grafiğin “tüm çizimleri gizle” ayarı açık. Görünürlük denetimi kilitli manuel çizimler:'),
      ...names.map((name,index)=>(index+1)+'. '+phrase(name.en,name.tr)),
      phrase('These are not individual drawing locks. Nothing changed.',
        'Bu, çizimlerin tek tek kilitlendiği anlamına gelmez. Hiçbir ayar değişmedi.')].join('\n');
  }
  if(id==='drawing-tool-catalog'){
    const groups={Notes:'Notlar',Lines:'Çizgiler',Channels:'Kanallar',Gann:'Gann',
      Shapes:'Şekiller',Fibonacci:'Fibonacci',Elliott:'Elliott',Measures:'Ölçümler'};
    const tools=action.group===null?chartObjects:chartObjects.filter(tool=>tool.group===action.group);
    if(!tools.length)return no();
    const keys=[...new Set(tools.map(tool=>tool.group))];
    const lines=keys.map(group=>phrase(group,groups[group]??group)+': '+
      tools.filter(tool=>tool.group===group).map(tool=>phrase(tool.en,tool.tr)+
        (action.group?' ('+tool.points+phrase(tool.points===1?' point':' points',' nokta')+')':'')).join(', '));
    const example=action.group?tools[0]:tools.find(tool=>tool.id==='trend')??tools[0];
    return [
      phrase('Manual drawing tools: ','Elle çizim araçları: ')+tools.length+'.',
      ...lines,
      phrase('To select one, say “Select '+example.en.toLowerCase()+' tool”. You place the points on the chart.',
        'Birini seçmek için “Çizim aracı olarak '+example.tr+' seç” yaz. Noktaları grafikte sen koyarsın.')
    ].join('\n');
  }
  if(id==='drawing-tool-compare'){
    if(!Array.isArray(action.tools)||action.tools.length!==2||action.tools[0]===action.tools[1])return no();
    const pair=action.tools.map(key=>chartObjects.find(({id})=>id===key));
    if(pair.some(tool=>!tool))return no();
    const purpose={
      trend:['Joins the two chosen points.','İşaretlediğin iki noktayı birleştirir.'],
      ray:['Starts at the first point and extends past the second.','İlk noktadan başlar, ikinci noktanın yönünde uzar.'],
      extended:['Extends the line in both directions.','Çizgiyi iki yönde uzatır.'],
      channel:['Two points set the main line; the third sets the opposite edge.',
        'İki nokta ana çizgiyi, üçüncü nokta karşı kenarı belirler.'],
      regression:['Uses the closed candles between the two times to fit the channel.',
        'Kanalı seçtiğin iki zaman arasındaki kapanmış mumlardan hesaplar.'],
      fib:['Marks retracement levels within the chosen move.','Seçtiğin hareketin içindeki geri çekilme seviyelerini gösterir.'],
      fibextension:['Projects levels from a third point using the first two points’ move.',
        'İlk iki noktanın fiyat hareketini üçüncü noktadan ileri yansıtır.'],
      horizontal:['Marks a price across the chart.','Grafik boyunca bir fiyatı işaretler.'],
      vertical:['Marks a time across the chart.','Grafik boyunca bir zamanı işaretler.']
    };
    const groups={Notes:'Notlar',Lines:'Çizgiler',Channels:'Kanallar',Gann:'Gann',
      Shapes:'Şekiller',Fibonacci:'Fibonacci',Elliott:'Elliott',Measures:'Ölçümler'};
    const rows=pair.map(tool=>phrase(tool.en,tool.tr)+' · '+tool.points+
      phrase(tool.points===1?' point.':' points.',' nokta.')+(action.countsOnly?'':purpose[tool.id]?
        ' '+phrase(...purpose[tool.id]):' '+phrase('Group: ','Grup: ')+phrase(tool.group,groups[tool.group]??tool.group)+'.'));
    return [...rows,phrase('I did not select either tool.','İki aracı da seçmedim.')].join('\n');
  }
  if(id==='drawing-tool-named-help'){
    if(action.ambiguous===true)
      return phrase('Several tools fit that name. Name a specific tool or ask for the drawing tool list.',
        'Bu ad birden fazla araca uyabilir. Tam araç adını yaz veya çizim araçlarını listelememi iste.');
    const tool=chartObjects.find(({id})=>id===action.tool);
    if(!tool)return no();
    const guidance={
      text:['Write the note first, then place it with one tap or click on the chart.',
        'Önce notu yaz, sonra grafikte bir noktaya dokunarak veya tıklayarak yerleştir.'],
      trend:['Place the start and end of the line in order.','Çizginin başlangıç ve bitiş noktalarını sırayla koy.'],
      channel:['Use two points for the main line and a third for the opposite edge.',
        'Ana çizgi için iki nokta, karşı kenar için üçüncü bir nokta koy.'],
      fibextension:['Place the move’s start and end, then the starting point for the projection.',
        'Hareketin başlangıç ve bitişini işaretle; üçüncü noktayı uzatmanın başlayacağı yere koy.']
    };
    return [
      phrase(tool.en,tool.tr)+' · '+tool.points+phrase(tool.points===1?' point.':' points.',' nokta.'),
      guidance[tool.id]?phrase(...guidance[tool.id]):phrase('Place the points on the chart in order.',
        'Noktaları grafikte sırayla koy.'),
      phrase('To select it: “Select '+tool.en.toLowerCase()+' tool”. I did not select it.',
        'Seçmek için “Çizim aracı olarak '+tool.tr+' seç” yaz. Aracı seçmedim.')
    ].join('\n');
  }
  if(id==='drawing-tool-help'){
    const trend=chartObjects.find(({id})=>id==='trend');
    return [
      phrase('Manual drawing: I select the tool; you place the points on the chart.',
        'Elle çizim: Aracı ben seçerim, noktaları grafikte sen koyarsın.'),
      ...(trend?[phrase('Try “Select '+trend.en.toLowerCase()+' tool”. It takes '+trend.points+' points.',
        '“Çizim aracı olarak '+trend.tr+' seç” yaz. '+trend.points+' nokta gerekir.')]:[]),
      phrase('Ask “Which drawing tool is selected?” to check the current tool and how many points are left.',
        '“Hangi çizim aracı seçili?” diye sor; aracı ve kaç nokta kaldığını söyleyeyim.'),
      phrase('“Cancel the selected drawing tool” cancels an unfinished drawing, not finished ones.',
        '“Seçili çizim aracını iptal et” yalnızca yarım kalan çizimi iptal eder.'),
      phrase('For a line I draw myself, try “Son kapanan muma dikey çizgi çiz”. I only place it if I can verify the closed candle.',
        'Benim çizeceğim bir çizgi için “Son kapanan muma dikey çizgi çiz” yaz. Kapanmış mumu doğrulayabilirsem çizerim.')
    ].join('\n');
  }
  const panels={calendar:'calendar','data-window':'data-window',objects:'objects',tables:'tables',
    'chart-settings':'chart-settings',watch:'watchlist'};
  if(Object.hasOwn(panels,id)){
    if(!workbench||!show()||!workbench.showInstrument(panels[id]))return no();
    return reply(phrase(...adamTools[id]));
  }
  if(id==='drawing-pending-points'){
    const state=adamVerifiedDrawingSelection(),symbol=currentSymbol()[0];
    if(!state||!symbol||!['all','first','last','span'].includes(action.point))return no();
    const tool=chartObjects.find(({id})=>id===state.mode);
    if(!tool||!state.used)return phrase('There are no unfinished drawing points on this chart.',
      'Bu grafikte yarım çizime ait nokta yok.');
    const points=JSON.parse(state.anchors),now=Math.floor(Date.now()/1000);
    if(points.some(({time})=>!Number.isSafeInteger(time)||time<1||time>now||time>8.64e12))return no();
    if(action.point==='span'){
      if(points.length<2)return phrase('At least two placed points are needed. I did not change the drawing.',
        'Ölçmek için en az iki yerleştirilmiş nokta gerekiyor. Çizime dokunmadım.');
      const first=points[0],last=points.at(-1),delta=last.price-first.price,seconds=last.time-first.time;
      if(!Number.isFinite(delta))return no();
      const magnitude=Math.abs(delta),shown=priceText(magnitude,symbol,Math.max(Math.abs(first.price),Math.abs(last.price)));
      const difference=(delta<0?'−':delta>0?'+':'')+
        (magnitude>0&&shown===priceText(0,symbol,Math.max(Math.abs(first.price),Math.abs(last.price)))?
          String(Number(magnitude.toPrecision(12))):shown);
      let remaining=Math.abs(seconds);
      const units=[[86400,'d','gün'],[3600,'h','sa'],[60,'min','dk'],[1,'s','sn']];
      const duration=units.flatMap(([size,en,tr])=>{
        const n=Math.floor(remaining/size);remaining%=size;
        return n?[n+' '+phrase(en,tr)]:[];
      }).join(' ');
      return [
        phrase(tool.en,tool.tr)+' · '+symbol+' · '+phrase('first → last placed point','ilk → son yerleştirilen nokta'),
        phrase('Price difference: ','Fiyat farkı: ')+difference,
        phrase('Time difference: ','Zaman farkı: ')+(seconds?
          duration+(seconds<0?phrase(' earlier',' daha erken'):phrase(' later',' daha geç')):
          phrase('same time','aynı saat')),
        phrase('Point coordinates only; this is not a candle count. I did not change the drawing.',
          'Ölçüm noktaların koordinatlarına dayanır; mum sayısı değildir. Çizime dokunmadım.')
      ].join('\n');
    }
    const wanted=action.point==='first'?[0]:action.point==='last'?[points.length-1]:points.map((_,index)=>index);
    const records=new Map(wanted.map(index=>[points[index].time,0]));
    for(const row of bars){
      const time=row?.[0];
      if(records.has(time))records.set(time,records.get(time)+1);
    }
    return [
      phrase(tool.en,tool.tr)+' · '+symbol+' · '+loadedInterval+phrase('m',' dk')+
        phrase(' · Pending points (UTC)',' · Yarım çizim noktaları (UTC)'),
      ...wanted.map(index=>{
        const {time,price}=points[index];
        return (index+1)+'. '+new Date(time*1000).toISOString().slice(0,19).replace('T',' ')+' · '+
          phrase('point price: ','nokta fiyatı: ')+priceText(price,symbol)+' · '+
          (records.get(time)===1?phrase('matches a loaded closed candle opening','yüklü kapanmış mum açılışıyla eşleşiyor'):
            phrase('no unique loaded closed candle match','tek bir yüklü kapanmış mumla eşleşme doğrulanmadı'));
      })
    ].join('\n');
  }
  if(id==='drawing-pending-undo'){
    const before=adamVerifiedDrawingSelection();
    if(!before||!action.initial||JSON.stringify(before)!==JSON.stringify(action.initial))return phrase(
      'I could not verify the original pending drawing. I did not undo anything.',
      'İlk yarım çizimi doğrulayamadım. Hiçbir şeyi geri almadım.');
    if(!before.mode||before.used===0)return phrase(
      'There is no pending point to undo. Finished drawings were not touched.',
      'Geri alınacak yarım çizim noktası yok. Bitmiş çizimlere dokunmadım.');
    const tool=chartObjects.find(({id})=>id===before.mode);
    if(!tool||typeof marketDrawings.undo!=='function'||typeof drawingTools.refresh!=='function')return no();
    // Undo descends into the finished drawing list only when there are no pending anchors.
    marketDrawings.undo();drawingTools.refresh();draw();
    const after=adamVerifiedDrawingSelection();
    if(!after||after.owner!==before.owner||after.mode!==before.mode||after.ink!==before.ink||
      after.used!==before.used-1||after.anchors!==before.prefix)return phrase(
      'I could not verify the point removal on the same chart.',
      'Noktanın aynı grafikte geri alındığını doğrulayamadım.');
    return phrase('I removed only the last pending point. ','Yalnızca yarım çizimin son noktasını geri aldım. ')+
      phrase(tool.en,tool.tr)+phrase(' remains selected. ',' seçili kaldı. ')+
      (tool.points-after.used)+phrase(' points left.',' nokta kaldı.');
  }
  if(id==='drawing-tool-select-check'){
    const tool=chartObjects.find(({id})=>id===action.tool),before=adamVerifiedDrawingSelection();
    if(!tool||!before||!action.initial||JSON.stringify(before)!==JSON.stringify(action.initial))return phrase(
      'I could not verify the original chart and drawing state. I did not select a tool.',
      'İlk grafiği ve çizim durumunu doğrulayamadım. Araç seçmedim.');
    const same=before.mode===tool.id;
    if(!same&&(before.used>0||before.mode==='text'))return phrase(
      'A different drawing is unfinished. I kept it; finish or cancel it before switching.',
      'Başka bir çizim yarım. Ona dokunmadım; araç değiştirmeden önce bitir ya da iptal et.');
    if(!same&&tool.id==='text')return phrase(
      'A text tool needs a note before selection can be verified. Use “Select text note tool” first.',
      'Metin aracı doğrulanmadan önce bir not gerekiyor. Önce “Çizim aracı olarak Metin seç” yaz.');
    const selected=same||drawingTools.chooseMode(tool.id,{focus:false});
    const after=adamVerifiedDrawingSelection();
    if(!selected||!after||after.owner!==before.owner||after.mode!==tool.id||after.ink!==before.ink||
      (same?after.anchors!==before.anchors:after.used!==0))return phrase(
      'I could not verify the selection on the same chart. I did not place any points.',
      'Seçimi aynı grafikte doğrulayamadım. Grafiğe nokta koymadım.');
    return phrase(tool.en,tool.tr)+(same?phrase(' was already selected; verified.',' zaten seçiliydi, doğruladım.'):
      phrase(' selected and verified.',' seçildi ve doğrulandı.'))+' '+
      (tool.points-after.used)+phrase(' points left. I did not place any.',' nokta kaldı. Grafiğe nokta koymadım.');
  }
  if(['drawing-tool-status','drawing-tool-selected-help','drawing-tool-cancel','drawing-tool-diagnosis'].includes(id)){
    const diagnosis=id==='drawing-tool-diagnosis';
    const current=(en,tr)=>phrase('Manual drawing now: ','Elle çizimde şu an: ')+phrase(en,tr);
    const unverified=()=>diagnosis?current(
      'I could not verify the drawing tool for this chart.',
      'Bu grafikte çizim aracının durumunu doğrulayamadım.'):no();
    if(diagnosis){
      if(pairWorkspace?.isOpen())return current('The comparison view is open. Use a single chart to draw.',
        'Karşılaştırma görünümü açık. Çizmek için tek grafiğe dön.');
      if(view!=='bars')return current('This is not a candle chart. Open the market chart to use manual drawing tools.',
        'Bu görünüm mum grafiği değil. Elle çizim için piyasa grafiğini aç.');
      if(replayEnd!==null)return current('Candle replay is active. Manual drawing is unavailable while replay is active.',
        'Mum tekrarı açık. Tekrar açıkken elle çizim yapılamıyor.');
      if(state==='loading')return current('The chart is still loading.',
        'Grafik hâlâ yükleniyor.');
      if(state!=='ready'||!bars.length)return current('There are no ready candle data to draw on.',
        'Üzerine çizim yapılabilecek mum verisi hazır değil.');
      if(!chartFrame?.times?.length||chartFrame.scaleScope!==adamPriceScaleScope())return current(
        'I could not verify a rendered drawing area for the current chart.',
        'Bu grafikte çizim yapılacak alanı doğrulayamadım.');
    }
    const selection=()=>{
      if(view!=='bars'||state!=='ready'||!bars.length||!drawingTools||replayEnd!==null||pairWorkspace?.isOpen()||
        String(byId('lens')?.value)!==String(loadedInterval))return null;
      const expected=marketDrawingScope({kind:view,status:state,source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker});
      const drawing=marketDrawings.get();
      if(!expected||drawing?.scope!==expected||!Array.isArray(drawing.anchors)||
        chart.classList.contains('drawing-cursor')!==Boolean(drawing.mode))return null;
      return drawing;
    };
    const drawing=selection();
    if(!drawing)return unverified();
    if(id==='drawing-tool-selected-help'&&(byId('pair-compare')?.open||
      !chartFrame?.times?.length||chartFrame.scaleScope!==adamPriceScaleScope()))return no();
    if(!drawing.mode&&diagnosis)return drawing.anchors.length?unverified():current(
      'No drawing tool is selected. Select the tool first.',
      'Çizim aracı seçili değil. Önce bir araç seç.');
    if(!drawing.mode)return drawing.anchors.length?no():phrase(
      'No drawing tool is selected. The cursor is active.',
      'Çizim aracı seçili değil. İmleç etkin.');
    const tool=chartObjects.find(({id})=>id===drawing.mode),used=drawing.anchors.length;
    if(!tool||used>=tool.points||drawing.anchors.some(point=>!Number.isFinite(point?.time)||!Number.isFinite(point?.price)))return unverified();
    if(diagnosis){
      const remaining=tool.points-used;
      return current(tool.en+' is waiting for '+remaining+(remaining===1?' more point.':' more points.'),
        tool.tr+' için '+remaining+' nokta daha gerekiyor.')+'\n'+phrase(
        'I cannot verify what happened on the previous attempt.',
        'Önceki denemede ne olduğunu doğrulayamıyorum.');
    }
    if(id==='drawing-tool-cancel'){
      const owner=objectTreeCurrentKey(drawing.scope);
      const completed=value=>JSON.stringify([value.hidden,value.items,marketDrawings.visibleItems()]);
      const before=completed(drawing);
      const cancelled=drawingTools.chooseMode('',{focus:false});
      const checked=selection();
      if(!cancelled||!checked||objectTreeCurrentKey(checked.scope)!==owner||
        checked.mode||checked.anchors.length||completed(checked)!==before)return phrase(
        'I could not verify cancellation on the same chart.',
        'Aynı grafikte çizim aracının iptal edildiğini doğrulayamadım.');
      return phrase('I cancelled the drawing tool. Finished drawings are unchanged.',
        'Çizim aracını iptal ettim. Tamamlanmış çizimlere dokunmadım.');
    }
    const title=phrase('Selected drawing tool: ','Seçili çizim aracı: ')+phrase(tool.en,tool.tr);
    const remaining=tool.points-used;
    const progress=title+'\n'+phrase('Points placed: ','Seçilen nokta: ')+used+'/'+tool.points+' · '+
      phrase('Remaining: ','Kalan: ')+remaining;
    if(id!=='drawing-tool-selected-help')return progress;
    const manual=tool.id==='text'?phrase('The note is ready. Tap or click where you want to place it on the chart.',
      'Not hazır. Grafikte yerleştirmek istediğin noktaya dokun ya da tıkla.'):
      remaining===1?phrase('Place the last point by tapping or clicking on the chart.',
        'Son noktayı grafiğe dokunarak veya tıklayarak koy.'):
        phrase('Tap or click the remaining '+remaining+' points on the chart, in order.',
          'Kalan '+remaining+' noktayı grafiğe sırayla dokunarak veya tıklayarak koy.');
    return progress+'\n'+manual+' '+phrase('I did not place any points.','Grafiğe nokta koymadım.');
  }
  if(id==='watch-inventory'){
    if(!Array.isArray(watchlist))return no();
    const installed=values=>[...new Set(values.filter(name=>instrumentsByName.has(name)))];
    const names=installed(watchlist);
    const saved=adamReadSavedWatch(),savedNames=saved?installed(saved):null;
    const storage=!savedNames?phrase('I could not verify a saved list on this device.',
      'Bu cihazda kayıtlı bir liste doğrulayamadım.'):
      JSON.stringify(savedNames)!==JSON.stringify(names)?phrase(
        'The saved list on this device differs from the current session.',
        'Bu cihazdaki kayıtlı liste oturumdaki listeden farklı.'):'';
    const out=[!names.length?phrase('The current watchlist is empty (0 symbols).','Şu an izleme listesi boş (0 sembol).'):
      phrase('Current watchlist: ','Şu an izleme listesinde ')+names.length+
      phrase(names.length===1?' symbol.':' symbols.',' sembol var.')];
    if(!action.countOnly)for(let i=0;i<names.length;i+=8)out.push(names.slice(i,i+8).join(' · '));
    if(storage)out.push(storage);
    return out.join('\n');
  }
  if(id==='pin-named-status'){
    const target=action.target;
    if(typeof target!=='string'||!Array.isArray(watchlist))return no();
    // Asking whether a metal is followed does not choose a quote currency.
    const metal=/^(?:altin|gold)$/.test(target)?'XAU':/^(?:gumus|silver)$/.test(target)?'XAG':null;
    const catalogChoices=metal?[...instrumentsByName.keys()].filter(name=>name.startsWith(metal+'/')):null;
    const result=catalogChoices?.length?{kind:'ambiguous',choices:catalogChoices}:readAdamMarketSwitch(target+' gec');
    if(result?.kind==='ambiguous')return phrase('Which exact pair should I check? ','Hangi pariteyi kontrol edeyim? ')+result.choices.join(' · ');
    const name=result?.kind==='resolved'?result.instrument?.name:null;
    if(!name||!instrumentsByName.has(name))return phrase('I could not find that pair in the chart catalog.',
      'Bu pariteyi grafik kataloğunda bulamadım.');
    return adamWatchMembershipText(name,watchlist.includes(name));
  }
  if(id==='pin-current-status'){
    const name=currentSymbol()[0],button=byId('pin-symbol');
    if(view!=='bars'||state!=='ready'||!bars.length||!name||pairWorkspace?.isOpen()||
      String(byId('lens')?.value)!==String(loadedInterval)||!chartFrame?.count||
      chartFrame.scaleScope!==adamPriceScaleScope())return no();
    const active=watchlist.includes(name);
    if(button?.getAttribute('aria-pressed')!==String(active))return no();
    return adamWatchMembershipText(name,active);
  }
  if(id==='indicator-catalog'){
    if(!indicatorToolbar||!show())return no();
    workbench?.dismissInstrument();
    if(!indicatorToolbar.openCatalog(chart))return no();
    return reply(phrase(...adamTools[id]));
  }
  if(id==='tracked'){
    const button=chartPanel.querySelector('.trade-watch-launch');
    if(!button||button.disabled||!show())return no();
    const target=byId(button.getAttribute('aria-controls'));
    if(!target)return no();
    if(!target.open)button.click();
    return target.open?reply(phrase(...adamTools[id])):no();
  }
  if(id==='chart-type-status'||id==='chart-type-check'){
    const activeType=()=>{
      const selected=byId('chart-types')?.querySelector('select')?.value;
      if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||
        String(byId('lens')?.value)!==String(loadedInterval)||selected!==chartType||
        !chartFrame?.count||chartFrame.scaleScope!==adamPriceScaleScope())return null;
      return chartPresentations.find(([value])=>value===selected)??null;
    };
    const before=activeType();
    if(!before)return no();
    let type=before,changed=false;
    if(id==='chart-type-check'){
      if(!chartPresentations.some(([value])=>value===action.type))return no();
      if(action.type!==before[0]){
        const owner=()=>objectTreeCurrentKey(adamPriceScaleScope(null));
        const key=owner();
        const result=changeChartAppearance('type',action.type);
        type=activeType();
        if(result?.kind!=='changed'||owner()!==key||type?.[0]!==action.type)return phrase(
          'I could not verify the new type on the same chart.',
          'Yeni grafik türünü aynı grafikte doğrulayamadım.');
        changed=true;
      }
    }
    const title=phrase('Active chart type: ','Etkin grafik türü: ')+phrase(type[1],type[2]);
    const verified=changed?phrase('Changed and verified.','Değiştirdim ve doğruladım.')+'\n'+title:title;
    return type[0]==='heikin'?verified+'\n'+phrase(
      'Heikin Ashi candles are calculated; they do not display the actual open and close prices.',
      'Heikin Ashi mumları hesaplanır; gerçek açılış ve kapanış fiyatlarını birebir göstermez.'):verified;
  }
  if(id==='chart-wide-status'){
    if(!adamWideChartScope())
      return phrase('I could not verify the wide chart layout setting.',
        'Geniş grafik görünümü ayarını doğrulayamadım.');
    const label=wideChart?phrase('Wide chart view is on.','Geniş grafik görünümü ayarı açık.'):
      phrase('Wide chart view is off.','Geniş grafik görünümü ayarı kapalı.');
    if(document.fullscreenElement===chartPanel||chartPanel.classList.contains('chart-focus'))
      return label+' '+phrase('That is separate from the fullscreen or focus view currently showing.',
        'Bu ayar, şu an açık olan tam ekran veya odak görünümünden ayrı.');
    return label;
  }
  if(id==='chart-height-status'){
    const proof=adamChartHeightProof();
    if(!proof)return phrase('I could not verify the rendered chart height in this view.',
      'Bu görünümde grafiğin ekrana çizilen yüksekliğini doğrulayamadım.');
    const measured=phrase('Rendered chart area height: ','Grafik alanının ekrandaki yüksekliği: ')+proof.height+
      phrase(' CSS px.',' CSS piksel.');
    if(proof.fitted)return measured+' '+phrase('Fit to screen is active.','Ekrana sığdırma etkin.');
    if(proof.configured!==null&&proof.configured!==proof.height)
      return measured+' '+phrase('The separate height setting is ','Ayrı yükseklik ayarı: ')+proof.configured+
        phrase(' CSS px.',' CSS piksel.');
    return measured;
  }
  if(id==='chart-fullscreen-status'){
    const owner=document.fullscreenElement;
    if(chartPanel?.isConnected&&!chartPanel.hidden){
      if(owner===chartPanel)return phrase('The chart is in browser fullscreen.',
        'Grafik tarayıcının tam ekran modunda.');
      if(owner)return phrase('Another element is in fullscreen, not the chart.',
        'Tam ekranda grafik değil, başka bir öğe var.');
      if(chartPanel.classList.contains('chart-focus'))return phrase(
        'Chart focus is on within the page. This is not browser fullscreen.',
        'Grafik sayfa içindeki odak görünümünde; tarayıcının tam ekran modu değil.');
      if(owner===null)return phrase('The chart is not in fullscreen or chart focus.',
        'Grafik ne tam ekran ne de odak görünümünde.');
    }
    return phrase('I could not verify the chart fullscreen state here.',
      'Bu görünümde grafiğin tam ekran durumunu doğrulayamadım.');
  }
  if(id==='side-panel-status')return readAdamSidePanelStatus(action.panel);
  if(id==='auto-refresh-status'){
    if(pairWorkspace?.isOpen())return phrase(
      'The companion chart is open. Ask on the main chart to check its automatic refresh.',
      'Eş grafik açık. Ana grafiğin otomatik yenilemesini kontrol etmek için tek grafiğe dön.');
    if(String(byId('lens')?.value)!==String(loadedInterval)||
        byId('auto-follow')?.getAttribute('aria-pressed')!==String(autoFollow))
      return phrase('I could not verify the automatic refresh setting on this chart.',
        'Bu grafikte otomatik yenileme ayarını doğrulayamadım.');
    const label=autoFollow?phrase('Automatic refresh: on.','Otomatik yenileme: açık.'):
      phrase('Automatic refresh: off.','Otomatik yenileme: kapalı.');
    const say=(en,tr)=>label+' '+phrase(en,tr);
    if(!autoFollow)return label;
    if(view!=='bars'||source==='CSV'||!isChartMarketPeriod(loadedInterval))
      return say('This view does not receive automatic live candle refreshes.',
        'Bu görünümde canlı mumlar otomatik yenilenmez.');
    if(replayEnd!==null)return say('Live candle refresh is paused during replay.',
      'Mum tekrarı sırasında canlı mum yenilemesi duraklatılır.');
    if(navigator.onLine===false)return say('The browser is offline.','Tarayıcı çevrimdışı.');
    if(document.hidden)return say('Refresh waits while this tab is hidden.','Bu sekme görünür olana kadar yenileme bekler.');
    if(state==='loading')return say('The chart is currently loading.','Grafik şu anda yükleniyor.');
    if(state==='ready'&&chartOffset!==0)return say('Live refresh is paused while viewing older candles.',
      'Geçmiş mumlara bakarken canlı yenileme duraklatılır.');
    const retry=canRetryMarket();
    if(!retry&&!canFollow())return say('The chart is not eligible for an automatic refresh right now.',
      'Grafik şu anda otomatik yenileme için uygun değil.');
    if(refreshBusy)return say('An automatic refresh request is already running.',
      'Bir otomatik yenileme isteği zaten sürüyor.');
    if(refreshDue>Date.now())return say('The next automatic check is waiting for its scheduled time.',
      'Bir sonraki otomatik kontrol için bekleniyor.');
    if(retry)return say('The failed chart is eligible for an automatic retry, but a new response has not been verified here.',
      'Yüklenemeyen grafik otomatik yeniden denemeye uygun. Yeni veri geldiğini doğrulamadım.');
    return say('The chart is eligible for automatic refresh. This setting does not verify that prices are current.',
      'Grafik otomatik yenilemeye uygun. Bu ayar fiyatların güncel olduğunu doğrulamaz.');
  }
  if(id==='chart-retry-status')return readAdamChartRetryReceipt();
  if(id==='chart-load-status'){
    if(view!=='bars'||pairWorkspace?.isOpen()||!loadedInterval||
      String(byId('lens')?.value)!==String(loadedInterval)||replayEnd!==null)return no();
    const label=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk');
    const response=(...rows)=>[label,...rows.filter(Boolean)].join('\n');
    if(state==='archive-only')return response(phrase('This timeframe requires a local CSV archive; no live candle request is made.',
      'Bu zaman dilimi yerel CSV arşivi gerektiriyor; canlı mum isteği yapılmıyor.'));
    if(source==='CSV'&&state==='ready')return response(phrase('This view uses the local CSV archive, not a live market request.',
        'Bu görünüm canlı piyasa isteği değil, yerel CSV arşivi kullanıyor.'));
    const offline=navigator.onLine===false;
    const offlineCopy=phrase('The browser currently reports being offline.','Tarayıcı şu anda çevrimdışı olduğunu bildiriyor.');
    if(state==='loading')return response(phrase('The candle request is still loading.','Mumlar hâlâ yükleniyor.'),offline?offlineCopy:null);
    const retained=state==='ready'&&bars.length&&(feedWarning||offline);
    if(state==='error'||retained){
      const headline=retained?phrase('The chart is keeping its last accepted candles.','Grafik son kabul edilen mumları gösteriyor.'):
        phrase('The chart could not load candles.','Grafik mumları yükleyemedi.');
      const known=['timeout','limited','forbidden','server','wrong-source','conflicting-candles','no-candles'].includes(feedIssue);
      const details=offline?offlineCopy:known?scanIssueMessage(feedIssue,phrase):
        feedIssue==='older'?phrase('The returned candles were older than the ones already accepted.',
          'Gelen mumlar son kabul edilenlerden daha eskiydi.'):
        feedIssue==='network'?phrase('The candle request failed with a connection error.',
          'Mum isteği bağlantı hatasıyla sonuçlandı.'):
        phrase('I don’t have a verified cause for this attempt.','Bu deneme için kesin bir neden doğrulayamadım.');
      return response(headline,details);
    }
    if(state==='ready'&&bars.length)return response(phrase('Candles are loaded now. I can’t verify the cause of an earlier failure.',
      'Mumlar şu anda yüklü. Önceki bir hatanın nedenini doğrulayamıyorum.'));
    return no();
  }
  if(id==='interval-route-inventory'){
    const lens=byId('lens');
    if(!lens?.isConnected||lens.tagName!=='SELECT'||lens.multiple||
       !['archive','market'].includes(action.route))return no();
    const options=new Map();
    for(const option of lens.options){
      const value=option.value,label=phrase(option.label,option.dataset.tr||option.label)?.trim();
      if(!/^[1-9]\d{0,6}$/.test(value)||!label||option.disabled||option.hidden||
         (option.parentElement!==lens&&(option.parentElement?.disabled||option.parentElement?.hidden)))continue;
      if(options.has(value))options.set(value,null);
      else options.set(value,label);
    }
    const verified=[...options].filter(([,label])=>label);
    if(!verified.length)return phrase('I could not verify any available timeframe choices.',
      'Kullanılabilir zaman dilimi seçeneği doğrulayamadım.');
    const archive=action.route==='archive';
    const names=verified.filter(([value])=>isChartMarketPeriod(value)!==archive).map(([,label])=>label);
    const heading=archive?phrase('Local CSV archive required: ','Yerel CSV arşivi gerekenler: '):
      phrase('Timeframes with a configured market data route: ','Piyasa veri yolu tanımlı zaman dilimleri: ');
    const caveat=archive?phrase('This does not check whether a local file already exists.',
      'Yerel dosyanın yüklü olup olmadığını bu liste kontrol etmez.'):
      phrase('A configured route is not proof of current candles for this symbol.',
        'Veri yolunun tanımlı olması, bu sembol için güncel mum bulunduğunu kanıtlamaz.');
    return [heading+(names.length?names.join(' · '):phrase('none in the verified choices','doğrulanan seçeneklerde yok')),caveat].join('\n');
  }
  if(id==='selected-interval-source'){
    const lens=byId('lens'),chosen=lens?.value;
    if(view!=='bars'||pairWorkspace?.isOpen()||lens?.tagName!=='SELECT'||lens.multiple||
       lens.selectedOptions.length!==1||lens.selectedOptions[0].disabled||lens.selectedOptions[0].hidden||
       lens.selectedOptions[0].parentElement?.disabled||lens.selectedOptions[0].parentElement?.hidden||
       typeof chosen!=='string'||!/^[1-9]\d{0,6}$/.test(chosen))
      return phrase('I could not verify the selected candle timeframe.',
        'Seçili mum zaman dilimini doğrulayamadım.');
    const duration=minutes=>Number(minutes)%1440===0?(Number(minutes)/1440)+phrase('d',' gün'):
      Number(minutes)%60===0?(Number(minutes)/60)+phrase('h',' sa'):minutes+phrase('m',' dk');
    const header=phrase('Selected timeframe: ','Seçilen zaman dilimi: ')+duration(chosen)+'.';
    const loaded=chosen===String(loadedInterval)&&state==='ready'&&bars.length>0&&['biquote','Kraken','CSV'].includes(source);
    if(loaded&&source==='CSV')return [header,phrase('The loaded candle series is from a local CSV, not the market feed.',
      'Yüklü mum serisi piyasa veri akışından değil, yerel CSV dosyasından geliyor.')].join('\n');
    const base=chartPeriodBaseMinutes(chosen);
    const route=!isChartMarketPeriod(chosen)?
      phrase('Configured route: local CSV archive only.','Tanımlı veri yolu: yalnızca yerel CSV arşivi.'):
      base!==null?phrase('Configured route: aggregate complete ','Tanımlı veri yolu: eksiksiz ')+duration(base)+
        phrase(' market candles.',' piyasa mumlarını birleştirme.'):
        phrase('Configured route: request this timeframe directly.','Tanımlı veri yolu: bu zaman dilimini doğrudan isteme.');
    return [header,route,loaded?
      phrase('Source of the accepted candle series: ','Kabul edilen mum serisinin kaynağı: ')+source+'.':
      phrase('No loaded series verified for this selection.','Bu seçim için yüklü mum serisi doğrulanmadı.')].join('\n');
  }
  if(id==='selected-interval-status'){
    const chosen=byId('lens')?.value,interval=String(loadedInterval);
    const valid=value=>typeof value==='string'&&/^[1-9]\d{0,7}$/.test(value);
    if(view!=='bars'||pairWorkspace?.isOpen()||!valid(chosen))
      return phrase('I could not verify a selected timeframe on a single candle chart.',
        'Tek bir mum grafiğinde seçilen zaman dilimini doğrulayamadım.');
    const label=phrase('Selected timeframe: ','Seçilen zaman dilimi: ')+chosen+phrase('m',' dk')+'.';
    const loaded=state==='ready'&&bars.length>0&&valid(interval)&&['biquote','Kraken','CSV'].includes(source);
    const result=state==='archive-only'&&chosen===interval?
      phrase('This timeframe requires a local CSV archive before candles can be shown.',
        'Bu zaman diliminde mum göstermek için yerel CSV arşivi gerekir.'):
      state==='loading'?(chosen===interval?
        phrase('It is still loading; I have not verified loaded candles yet.','Hâlâ yükleniyor; yüklendiğini doğrulamadım.'):
        phrase('I cannot match the current load to the selected timeframe.','Süren yüklemenin seçilen zaman dilimine ait olduğunu doğrulayamadım.')):
      state==='error'&&chosen===interval?
        phrase('The request did not produce loaded candles for this timeframe.','Bu zaman dilimi için mumlar yüklenemedi.'):
      loaded&&chosen!==interval?
        phrase('The accepted candle series is still ','Kabul edilen mum serisi hâlâ ')+interval+
          phrase('m, not the selected timeframe.',' dk; seçilen zaman dilimi yüklenmiş değil.'):
      loaded?
        (source==='CSV'?phrase('Loaded from the local CSV archive, not a live market request.',
          'Yerel CSV arşivinden yüklendi; canlı piyasa isteği değil.'):
          feedWarning?phrase('Previously accepted candles are loaded; a new response was not verified.',
            'Önceden kabul edilmiş mumlar yüklü; yeni veri geldiğini doğrulamadım.'):
          phrase('Candles for the selected timeframe are loaded. This does not verify current prices.',
            'Seçilen zaman diliminin mumları yüklü. Bu, fiyatların güncel olduğunu doğrulamaz.')):
      phrase('I could not verify loaded candles for the selected timeframe.',
        'Seçilen zaman dilimi için yüklü mumları doğrulayamadım.');
    return [label,result].join('\n');
  }
  if(id==='loaded-candle-count'||id==='loaded-candle-range'||id==='loaded-candle-time-gaps'){
    const symbol=currentSymbol()[0],interval=String(loadedInterval),total=bars.length;
    if(view!=='bars'||state!=='ready'||!symbol||!/^\d+$/.test(interval)||Number(interval)<=0||
       !total||pairWorkspace?.isOpen()||!['biquote','Kraken','CSV'].includes(source)||
       String(byId('lens')?.value)!==interval||
       (replayEnd!==null&&(!Number.isInteger(replayEnd)||replayEnd<12||replayEnd>total)))return no();
    const feed=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
    const header=symbol+' · '+interval+phrase('m',' dk')+' · '+feed;
    if(id!=='loaded-candle-count'){
      const end=replayEnd??total,now=Math.floor(Date.now()/1000);
      let first=0,last=0;
      for(let index=0;index<end;index++){
        const time=bars[index]?.[0];
        if(!Number.isSafeInteger(time)||time<=last||time>now||time>8.64e12)
          return phrase('I could not verify the order and timestamps of the loaded candles.',
            'Yüklü mumların sırasını ve zamanlarını doğrulayamadım.');
        if(index===0)first=time;
        last=time;
      }
      if(id==='loaded-candle-time-gaps'){
        if(end<2)return header+'\n'+phrase('At least two candles are needed to check for a time gap.',
          'Zaman boşluğunu kontrol etmek için en az iki mum gerekir.');
        const data=replayEnd===null?bars:bars.slice(0,end);
        const gaps=chartDiscontinuities(data,interval),recent=gaps.at(-1);
        return [
          header,
          (replayEnd===null?phrase('Time gaps among loaded candles: ','Yüklü mumlar arasındaki zaman boşluğu: '):
            phrase('Time gaps among revealed replay candles: ','Tekrarda açığa çıkan mumlar arasındaki zaman boşluğu: '))+gaps.length+'.',
          recent!==undefined?phrase('Most recent gap, between candle openings: ','Son boşluğun iki yanındaki mum açılışları: ')+
            timeLabel(data[recent-1][0])+' → '+timeLabel(data[recent][0]):null,
          phrase('A gap can reflect a market closure. This check does not verify missing records.',
            'Piyasa kapalıyken de zaman boşluğu oluşabilir. Bu kontrol eksik veri olduğunu kanıtlamaz.')
        ].filter(Boolean).join('\n');
      }
      return [
        header,
        (replayEnd===null?phrase('Loaded candle openings: ','Yüklü mumların açılışları: '):
          phrase('Revealed candle openings in replay: ','Mum tekrarında açığa çıkan mumların açılışları: '))+
          timeLabel(first)+(first===last?'':' → '+timeLabel(last)),
        phrase('These are candle opening times. They do not verify uninterrupted data.',
          'Bunlar mum açılış zamanlarıdır; verinin kesintisiz olduğunu göstermez.')
      ].join('\n');
    }
    return [
      header,
      phrase('Candles in the loaded chart series: ','Grafiğe yüklenen toplam mum kaydı: ')+total+'.',
      replayEnd!==null?phrase('Candles revealed in replay: ','Mum tekrarında açığa çıkan kayıt: ')+replayEnd+'.':null,
      phrase('This is not the visible candle count or proof of complete data.',
        'Bu sayı ekranda görünen mum sayısı değildir ve verinin eksiksiz olduğunu göstermez.')
    ].filter(Boolean).join('\n');
  }
  if(id==='chart-reading-help'){
    if(pairWorkspace?.isOpen())return phrase(
      'Two charts are open. For their identity and sources, ask “Which charts are open side by side?” or “What are the paired chart data sources?”',
      'İki grafik açık. Hangileri olduğunu ve kaynaklarını öğrenmek için “Yan yana hangi grafikler açık?” veya “Yan yana grafiklerin veri kaynakları neler?” diye sor.');
    if(byId('pair-compare')?.open)return phrase(
      'The comparison is open. Return to one chart to read that chart’s candles or move its window.',
      'Karşılaştırma açık. Bir grafiğin mumlarını okumak veya penceresini kaydırmak için tek grafiğe dön.');
    if(view!=='bars')return phrase('This is not a market candle chart. Open one to use candle-reading commands.',
      'Bu görünüm piyasa grafiği değil. Mum komutlarını kullanmak için bir piyasa grafiği aç.');
    const symbol=currentSymbol()[0],interval=String(loadedInterval);
    if(state!=='ready'||!symbol||!/^\d+$/.test(interval)||Number(interval)<=0||!bars.length||
      !['biquote','Kraken','CSV'].includes(source)||String(byId('lens')?.value)!==interval||
      (replayEnd!==null&&(!Number.isInteger(replayEnd)||replayEnd<12||replayEnd>bars.length)))return phrase(
      'I cannot yet verify candles for the selected timeframe. Ask “Has the selected timeframe loaded?”',
      'Seçili zaman diliminde mumları henüz doğrulayamıyorum. “Seçtiğim zaman dilimi yüklendi mi?” diye sor.');
    const frame=chartFrame,window=adamVerifiedClosedChartWindow(frame);
    return [
      symbol+' · '+interval+phrase('m',' dk')+' · '+
        (replayEnd!==null?phrase('Replay. Window readings only use revealed candles.','Mum tekrarı. Pencere okumaları yalnızca açığa çıkmış mumları kullanır.'):
          source==='CSV'?phrase('Local CSV archive.','Yerel CSV arşivi.'):
          phrase('Loaded candles, not a freshness check.','Yüklü mumlar, güncellik teyidi değil.')),
      phrase('Loaded series: “What time range do the loaded candles cover?” or “Where do the candles for the selected timeframe come from?”',
        'Yüklü seri: “Yüklü mumlar hangi zaman aralığında?” veya “Seçtiğim zaman diliminin mumları nereden geliyor?”'),
      !window?phrase('I cannot yet verify the chart window.','Grafik penceresini henüz doğrulayamıyorum.'):null,
      window&&frame.visibleCandles&&['candles','hollow','heikin'].includes(chartType)?phrase(
        'Candles on screen: “What time range do the visible candles cover?”',
        'Ekrandaki mumlar: “Grafikte görünen mumlar hangi zaman aralığında?”'):null,
      window?phrase(
        'Actual candle prices: “What are the high and low of the closed candles in the chart window?”',
        'Gerçek mum fiyatları: “Grafik penceresindeki kapanmış mumların en yüksek ve en düşük fiyatı ne?”'):null,
      window&&Number.isFinite(frame.min)&&Number.isFinite(frame.max)&&frame.max>frame.min&&
        frame.right>frame.left&&frame.bottom>frame.top?phrase(
          'Price-scale bounds: “What is the price axis range?”','Fiyat ekseni sınırları: “Grafikte görünen fiyat aralığı ne?”'):null,
      window&&adamLoadedEdgeScope()?phrase(
        'To move the window: “Go to the oldest loaded candle” or “Return to the latest loaded candle”.',
        'Pencereyi kaydırmak için: “En eski yüklü muma git” veya “En son yüklü muma dön”.'):null
    ].filter(Boolean).join('\n');
  }
  if(id==='closed-candle-utc-format')return phrase(
    'Give the candle opening as a valid date and time with UTC or an explicit offset; for example, “Read the candle at 2026-12-19 17:35 UTC+03:00”.',
    'Mumun açılışını geçerli tarih, saat ve UTC ya da açık saat farkıyla yaz. Örnek: “2026-12-19 17:35 UTC+03:00 mumunu oku”.');
  if(id==='closed-candle-range-format')return phrase(
    'Give both candle opening times as a valid date and time with UTC or an explicit offset.',
    'Her iki mum açılışını da geçerli tarih, saat ve UTC ya da açık saat farkıyla yaz.');
  if(id==='closed-candle-range-order')return phrase('The start time must not be after the end time.',
    'Başlangıç saati bitiş saatinden sonra olmamalı.');
  if(['closed-candle-utc-range','closed-candle-utc-summary','closed-candle-utc-gaps','closed-candle-anchored-summary'].includes(id)){
    const scope=adamUtcTapeScope(),anchored=id==='closed-candle-anchored-summary';
    if(!scope)return no();
    const minutes=action.minutes;
    if(anchored&&(!Number.isSafeInteger(minutes)||minutes<1||minutes>1440))return no();
    const end=anchored?bars[scope.end-1]?.[0]:action.end,start=anchored?end-minutes*60:action.start;
    if(![start,end].every(t=>Number.isSafeInteger(t)&&t>0&&t<=8.64e12)||end<start)return no();
    const summary=id==='closed-candle-utc-summary'||anchored,gapsOnly=id==='closed-candle-utc-gaps',selected=[];
    let count=0,firstRow=null,lastRow=null,high=-Infinity,low=Infinity;
    if(!adamVerifyClosedTape(scope.end,row=>{
      if(row[0]<start||row[0]>end)return;
      if(!adamValidClosedOhlc(row))return false;
      count++;
      if(gapsOnly)selected.push(row);
      if(summary){
        firstRow??=row;lastRow=row;
        high=Math.max(high,row[2]);low=Math.min(low,row[3]);
      }
    }))return phrase('I could not verify the sequence or records for that interval.',
      'Bu aralıktaki mum kayıtlarını veya sıralarını doğrulayamadım.');
    const replay=replayEnd!==null,first=bars[0][0],last=bars[scope.end-1][0];
    const label=timeLabel(start)+' → '+timeLabel(end)+phrase(' (opening times, both bounds included)',
      ' (açılış zamanları, iki sınır dahil)');
    const scopeLabel=replay?phrase('Revealed replay candles','Tekrarda açığa çıkan mumlar'):
      phrase('Loaded closed candles','Yüklü kapanmış mumlar');
    if(end<first||start>last)return label+'\n'+(replay?
      phrase('That interval is outside the revealed replay window.','Bu aralık tekrarda açığa çıkan mumların dışında.'):
      phrase('That interval is outside the loaded candle window.','Bu aralık yüklü mumların dışında.'));
    const gapMarks=gapsOnly&&selected.length>=2?chartDiscontinuities(selected,scope.interval):null;
    const lastGap=gapMarks?.at(-1);
    return [
      scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+label,
      anchored?(replay?phrase('Anchor: opening of the latest revealed closed candle in replay.',
        'Başlangıç noktası: tekrarda açığa çıkan son kapanmış mumun açılışı.'):
        phrase('Anchor: opening of the latest loaded closed candle, not the current clock time.',
          'Başlangıç noktası: şu anki saat değil, yüklü son kapanmış mumun açılışı.')):null,
      scopeLabel+': '+count+'.',
      summary?(count?[
        phrase('First recorded open: ','İlk kayıt açılışı: ')+priceText(firstRow[1],scope.symbol)+' ('+timeLabel(firstRow[0])+')'+' · '+
          phrase('Last recorded close: ','Son kayıt kapanışı: ')+priceText(lastRow[4],scope.symbol)+' ('+
            phrase('candle open: ','mum açılışı: ')+timeLabel(lastRow[0])+').',
        phrase('Highest recorded: ','En yüksek: ')+priceText(high,scope.symbol)+' · '+
          phrase('Lowest recorded: ','En düşük: ')+priceText(low,scope.symbol)+'.'
      ].join('\n'):phrase('There are no closed records in this interval to summarize.',
        'Bu aralıkta fiyat özeti çıkarılacak kapanmış kayıt yok.')):null,
      start<first||end>last?phrase('Only part of the requested interval is covered by this local window.',
        'İstenen aralığın yalnızca bir bölümü mevcut mum penceresiyle örtüşüyor.'):null,
      gapsOnly?(gapMarks?phrase('Time gaps within these records: ','Bu kayıtların arasındaki zaman boşluğu: ')+gapMarks.length+'.':
        phrase('At least two closed candles in the interval are needed to check gaps.',
          'Boşluk kontrolü için aralıkta en az iki kapanmış mum gerekir.')):null,
      lastGap!==undefined?phrase('Latest gap, between recorded openings: ','Son boşluğun iki yanındaki kayıt açılışları: ')+
        timeLabel(selected[lastGap-1][0])+' → '+timeLabel(selected[lastGap][0])+'.':null,
      gapsOnly?phrase('This does not establish missing data or the cause of a gap.',
        'Bu kontrol eksik veri olduğunu veya boşluğun nedenini kanıtlamaz.'):
        phrase('This counts records, not proof of continuous data.','Bu sayı kayıt sayısıdır; verinin kesintisiz olduğunu göstermez.')
    ].filter(Boolean).join('\n');
  }
  if(id==='latest-closed-display-time'){
    const scope=adamUtcTapeScope(),zone=appearancePrefs.read().zone;
    const fail=()=>phrase('I could not verify a closed candle and the active chart time zone.',
      'Kapanmış mumu ve etkin grafik saat dilimini doğrulayamadım.');
    if(!scope||typeof zone!=='string'||normalizeAppearance({zone}).zone!==zone||chartAppearance?.zone!==zone)return fail();
    const inWindow=action.inWindow===true,window=inWindow?adamVerifiedClosedChartWindow(chartFrame):null;
    if(inWindow&&!window)return phrase('I could not verify the current chart time window.',
      'Grafiğin açık zaman penceresini doğrulayamadım.');
    const both=inWindow&&action.both===true,first=inWindow&&action.first===true,end=window?.last??scope.end;
    const indices=both?[...new Set([window.first,end-1])]:[first?window.first:end-1];
    if(!adamVerifyClosedTape(end,()=>{})||indices.some(index=>!bars[index]||!adamValidClosedOhlc(bars[index])))return fail();
    try{
      const formatter=new Intl.DateTimeFormat('en-GB',{
        timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',
        second:'2-digit',hourCycle:'h23',timeZoneName:'longOffset'
      });
      const times=indices.map(index=>{
        const opening=new Date(bars[index][0]*1000);
        const parts=Object.fromEntries(formatter.formatToParts(opening).map(({type,value})=>[type,value]));
        const offset=parts.timeZoneName?.replace(/^GMT/,'UTC').replace(/^UTC$/,'UTC+00:00');
        if(!/^UTC[+-]\d{2}:\d{2}$/.test(offset??''))return null;
        return {local:parts.year+'-'+parts.month+'-'+parts.day+' '+parts.hour+':'+parts.minute+':'+parts.second+' '+offset,
          utc:opening.toISOString()};
      });
      if(times.some(time=>time===null))return fail();
      const replay=replayEnd!==null,chartTime=phrase('Chart time (','Grafik saati (')+zone+'): ';
      const utcOpening=phrase('UTC opening: ','UTC açılışı: ');
      const header=scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · ';
      if(both)return [header+(replay?phrase('Replay · ','Mum tekrarı · '):'')+
        (times.length===1?phrase('One closed candle in the time window','Zaman penceresinde tek kapanmış mum'):
          phrase('First and last closed candles in the time window','Zaman penceresindeki ilk ve son kapanmış mum')),
        ...times.map(({local,utc},index)=>(times.length===1?'':index===0?phrase('First · ','İlk · '):phrase('Last · ','Son · '))+
          chartTime+local+' · '+utcOpening+utc)].join('\n');
      const label=inWindow?
        ((replay?phrase('Replay · ','Mum tekrarı · '):'')+(first?phrase('First closed candle in the time window','Zaman penceresindeki ilk kapanmış mum'):
          phrase('Last closed candle in the time window','Zaman penceresindeki son kapanmış mum'))):
        replay?phrase('Last revealed closed candle','Tekrarda açığa çıkan son kapanmış mum'):
          phrase('Last loaded closed candle','Son yüklü kapanmış mum');
      return [header+label,chartTime+times[0].local,utcOpening+times[0].utc].join('\n');
    }catch{return fail();}
  }
  if(id==='recent-closed-candle-list'){
    const scope=adamUtcTapeScope(),count=action.count;
    if(!scope||!Number.isSafeInteger(count)||count<1||count>10)return no();
    const inWindow=action.inWindow===true;
    const window=inWindow?adamVerifiedClosedChartWindow(chartFrame):null;
    if(inWindow&&!window)return no();
    const end=window?.last??scope.end,start=Math.max(window?.first??0,end-count-(action.wickReentry===true?1:0)),rows=[];
    if(!adamVerifyClosedTape(end,(row,index)=>{
      if(index<start)return;
      if(!adamValidClosedOhlc(row))return false;
      rows.push(row);
    }))return phrase('I could not verify the sequence or prices of the requested closed candles.',
      'İstenen kapanmış mumların sırasını veya fiyatlarını doğrulayamadım.');
    const replay=replayEnd!==null,feed=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
    if(action.wickReentry===true){
      const step=Number(scope.interval)*60;
      if(!Number.isSafeInteger(step)||step<=0)return no();
      const heading=scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
        (replay?phrase('Revealed closed candles in replay','Tekrarda açığa çıkan kapanmış mumlar'):
          phrase('Verified loaded closed candles','Doğrulanan yüklü kapanmış mumlar'));
      let checked=0,up=0,down=0,matching=0,gaps=0;
      const evidence=[];
      for(let i=1;i<rows.length;i++){
        const [previousTime,,previousHigh,previousLow]=rows[i-1];
        const [time,open,high,low,close]=rows[i];
        if(time-previousTime!==step){gaps++;continue;}
        checked++;
        if(Math.min(open,close)<previousLow||Math.max(open,close)>previousHigh)continue;
        const above=high>previousHigh,below=low<previousLow;
        if(above)up++;
        if(below)down++;
        if(above||below){
          matching++;
          if(action.wickEvidence===true){
            const scale=Math.max(Math.abs(high),Math.abs(low),Math.abs(previousHigh),Math.abs(previousLow));
            const display=value=>priceText(value,scope.symbol,scale);
            const direction=above&&below?phrase('Both sides','İki taraf'):above?phrase('Upper wick','Üst fitil'):phrase('Lower wick','Alt fitil');
            evidence.push(phrase('UTC opening: ','UTC açılış: ')+timeLabel(time)+' · '+direction+
              ' · '+phrase('Candle low–high: ','Mum dip–tepe: ')+display(low)+' – '+display(high)+
              ' · '+phrase('Previous low–high: ','Önceki dip–tepe: ')+display(previousLow)+' – '+display(previousHigh));
          }
        }
      }
      const unavailable=count-checked-gaps;
      return [heading,phrase('Requested: ','İstenen: ')+count+' · '+phrase('Compared: ','Karşılaştırılan: ')+checked,
        checked?phrase('Candles with a wick beyond the prior range and a body inside: ',
          'Fitili taşan, gövdesi önceki aralıkta kalan mum: ')+matching+' · '+
          phrase('Above: ','Üstte: ')+up+' · '+phrase('Below: ','Altta: ')+down:
          phrase('No comparable consecutive closed candles.','Karşılaştırılabilir ardışık kapanmış mum yok.'),
        gaps?phrase('Skipped because of a time gap: ','Zaman kopukluğu nedeniyle atlanan: ')+gaps:null,
        unavailable?phrase('Could not compare because history was insufficient: ','Geçmiş veri yetersiz olduğu için karşılaştırılamayan: ')+unavailable:null,
        checked?phrase('A two-sided wick counts once in the candle total.',
          'İki taraftan taşan mum, mum toplamında bir kez sayılır.'):null,
        action.wickEvidence===true&&checked?(evidence.length?phrase('Matching closed candles:','Eşleşen kapanmış mumlar:'):
          phrase('No matching candles among the compared candles.','Karşılaştırılan mumlarda eşleşme yok.')):null,
        ...evidence,

      ].filter(Boolean).join('\n');
    }
    if(action.bodyShare===true||action.rangeOverlap===true){
      const heading=scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
        (replay?phrase('Revealed closed candles in replay','Tekrarda açığa çıkan kapanmış mumlar'):
          phrase('Verified loaded closed candles','Doğrulanan yüklü kapanmış mumlar'));
      const answer=(...lines)=>[heading,...lines].join('\n');
      if(rows.length!==2)return answer(phrase('Two verified closed candles are required.',
        'Karşılaştırmak için doğrulanmış iki kapanmış mum gerekiyor.'));
      const step=Number(scope.interval)*60;
      if(!Number.isSafeInteger(step)||step<=0||rows[1][0]-rows[0][0]!==step)
        return answer(phrase('There is a time gap between these candles; they are not consecutive.',
          'Mumlar arasında zaman kopukluğu var; ardışık değiller.'));
      if(action.rangeOverlap===true){
        const lower=Math.max(rows[0][3],rows[1][3]),upper=Math.min(rows[0][2],rows[1][2]);
        const display=value=>priceText(value,scope.symbol,Math.max(...rows.flatMap(row=>[Math.abs(row[2]),Math.abs(row[3])])));
        const sources=rows.map(([time,,high,low],i)=>(i===0?phrase('Previous candle','Önceki mum'):
          phrase('Latest candle','Son mum'))+' · '+phrase('UTC opening: ','UTC açılış: ')+timeLabel(time)+' · '+
          display(low)+' – '+display(high));
        const distance=Math.abs(upper-lower);
        const measured=Number.isFinite(distance)?display(distance):phrase('could not be calculated','hesaplanamadı');
        if(lower===upper)return answer(...sources,phrase('The ranges only touch at: ','Aralıklar yalnızca şu fiyatta temas ediyor: ')+display(lower));
        if(lower>upper)return answer(...sources,phrase('The price ranges do not overlap. Distance between them: ',
          'Fiyat aralıkları örtüşmüyor. Aralarındaki mesafe: ')+measured);
        return answer(...sources,phrase('Shared price range: ','Ortak fiyat aralığı: ')+display(lower)+' – '+display(upper)+
          ' · '+phrase('Width: ','Genişlik: ')+measured);
      }
      const spans=rows.map(([time,open,high,low,close])=>({time,range:high-low,body:Math.abs(close-open)}));
      if(spans.some(({range,body})=>!Number.isFinite(range)||!Number.isFinite(body)))
        return answer(phrase('The price ranges could not be verified.','Mumların fiyat aralıklarını doğrulayamadım.'));
      const pct=new Intl.NumberFormat(language?'tr-TR':'en',{style:'percent',maximumFractionDigits:2});
      const ratios=spans.map(({body,range})=>range>0?body/range:null);
      const labels=[phrase('Previous candle','Önceki mum'),phrase('Latest candle','Son mum')];
      const values=spans.map(({time},i)=>labels[i]+' · '+phrase('UTC opening: ','UTC açılış: ')+timeLabel(time)+' · '+
        (ratios[i]===null?phrase('undefined (high equals low)','hesaplanamaz (tepe = dip)'):pct.format(ratios[i])));
      if(ratios.includes(null))return answer(...values,phrase('Zero range: no comparison.','Sıfır aralık nedeniyle karşılaştırma yapılamaz.'));
      const same=Math.abs(ratios[0]-ratios[1])<=4*Number.EPSILON;
      const verdict=same?phrase('Both body shares are equal.','İki mumun gövde oranı eşit.'):
        pct.format(ratios[0])===pct.format(ratios[1])?phrase('Both body shares round to the same percentage.',
          'Yuvarlanınca iki mumun gövde oranı aynı görünüyor.'):
          (ratios[0]>ratios[1]?phrase('The previous candle has the larger body share.','Önceki mumun gövde oranı daha yüksek.'):
            phrase('The latest candle has the larger body share.','Son mumun gövde oranı daha yüksek.'));
      return answer(...values,verdict);
    }
    if(action.closePosition===true||action.composition===true){
      const bar=rows.at(-1);
      if(!bar)return phrase('No verified closed candles are available.','Doğrulanmış kapanmış mum yok.');
      const [time,open,high,low,close]=bar;
      const range=high-low;
      const heading=scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
        (replay?phrase('Last revealed closed candle in replay','Tekrarda açığa çıkan son kapanmış mum'):
          phrase('Last verified loaded closed candle','Doğrulanan son yüklü kapanmış mum'));
      const display=value=>priceText(value,scope.symbol,Math.max(Math.abs(high),Math.abs(low)));
      if(action.composition===true){
        if(!Number.isFinite(range))return phrase('The price range could not be verified.',
          'Mumun fiyat aralığını doğrulayamadım.');
        const pct=new Intl.NumberFormat(language?'tr-TR':'en',{style:'percent',maximumFractionDigits:2});
        const parts=[
          [phrase('Body','Gövde'),Math.abs(close-open)],
          [phrase('Upper wick','Üst fitil'),high-Math.max(open,close)],
          [phrase('Lower wick','Alt fitil'),Math.min(open,close)-low],
        ];
        return [heading,phrase('UTC opening: ','UTC açılış: ')+timeLabel(time),
          phrase('High − low: ','Tepe − dip: ')+display(range),
          ...parts.map(([label,length])=>label+': '+display(length)+(range>0?' · '+pct.format(length/range):'')),
          range===0?phrase('High and low are equal; percentages are undefined.',
            'Tepe ve dip eşit; oran hesaplanamaz.'):
            phrase('Percentages are rounded.','Oranlar yuvarlanmıştır.')].join('\n');
      }
      const info=[heading,phrase('UTC opening: ','UTC açılış: ')+timeLabel(time),
        phrase('Low: ','En düşük: ')+display(low)+' · '+phrase('Close: ','Kapanış: ')+display(close)+' · '+
          phrase('High: ','En yüksek: ')+display(high)];
      if(range===0)info.push(phrase('High and low are equal; no relative close position.',
        'Tepe ve dip eşit; aralık içindeki konum hesaplanamaz.'));
      else if(!Number.isFinite(range))info.push(phrase('The price range could not be verified.',
        'Mumun fiyat aralığını doğrulayamadım.'));
      else{
        const position=(close-low)/range;
        const pct=new Intl.NumberFormat(language?'tr-TR':'en',{style:'percent',maximumFractionDigits:2}).format(position);
        const near=close===low?phrase('at the low','dipte'):close===high?phrase('at the high','tepede'):
          Math.abs(position-.5)<=4*Number.EPSILON?phrase('at the midpoint','tam ortada'):
          position>.5?phrase('closer to the high','tepeye daha yakın'):phrase('closer to the low','dibe daha yakın');
        info.push(phrase('Position from the low: ','Dipten itibaren konum: ')+pct+' · '+near);
      }
      return info.join('\n');
    }
    if(action.widest===true){
      if(!rows.length)return phrase('No verified closed candles are available.','Doğrulanmış kapanmış mum yok.');
      const spans=rows.map(([time,,high,low])=>({time,high,low,range:high-low}));
      if(spans.some(x=>!Number.isFinite(x.range)))return phrase('The price ranges could not be verified.',
        'Mumların fiyat aralıklarını doğrulayamadım.');
      const best=spans.reduce((a,b)=>b.range>a.range?b:a);
      const tied=spans.filter(x=>{
        // Ignore only subtraction roundoff at the scale of the source prices.
        const tolerance=2*Number.EPSILON*Math.max(Math.abs(best.high),Math.abs(best.low),Math.abs(x.high),Math.abs(x.low));
        return best.range-x.range<=tolerance;
      });
      const display=value=>priceText(value,scope.symbol,Math.max(Math.abs(best.high),Math.abs(best.low)));
      return [
        scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
          (replay?phrase('Revealed closed candles in replay: ','Tekrarda açığa çıkan kapanmış mumlar: '):
            phrase('Verified loaded closed candles: ','Doğrulanan yüklü kapanmış mumlar: '))+rows.length,
        phrase('Largest high–low range: ','En geniş fiyat aralığı: ')+display(best.range),
        tied.length>1?phrase('Candles tied for the widest range: ','En geniş aralıkta eşit mum sayısı: ')+tied.length:null,
        ...tied.map(x=>phrase('UTC opening: ','UTC açılış: ')+timeLabel(x.time)+' · '+
          phrase('High: ','En yüksek: ')+display(x.high)+' · '+phrase('Low: ','En düşük: ')+display(x.low)),
        rows.length<count?phrase('Requested: ','İstenen: ')+count+phrase('; only counted the available candles.',
          '; yalnızca mevcut mumlar sayıldı.'):null
      ].filter(Boolean).join('\n');
    }
    if(action.directions===true||action.streaks===true){
      if(!rows.length)return phrase('No verified closed candles are available.','Doğrulanmış kapanmış mum yok.');
      let up=0,down=0,equal=0,longestUp=0,longestDown=0,run=0,lastTime=null,lastDirection=0,breaks=0;
      const step=Number(scope.interval)*60;
      for(const [time,open,,,close] of rows){
        const direction=close>open?1:close<open?-1:0;
        if(direction>0)up++;
        else if(direction<0)down++;
        else equal++;
        if(action.streaks!==true)continue;
        const timeBreak=lastTime!==null&&time-lastTime!==step;
        if(timeBreak)breaks++;
        run=direction?(timeBreak||direction!==lastDirection?1:run+1):0;
        if(direction>0)longestUp=Math.max(longestUp,run);
        else if(direction<0)longestDown=Math.max(longestDown,run);
        lastTime=time;lastDirection=direction;
      }
      return [
        scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
          (replay?phrase('Revealed closed candles in replay: ','Tekrarda açığa çıkan kapanmış mumlar: '):
            phrase('Verified loaded closed candles: ','Doğrulanan yüklü kapanmış mumlar: '))+rows.length,
        action.streaks===true?
          phrase('Longest up streak: ','En uzun yükseliş serisi: ')+longestUp+' · '+
            phrase('Longest down streak: ','En uzun düşüş serisi: ')+longestDown:
          phrase('Up: ','Yükseliş: ')+up+' · '+phrase('Down: ','Düşüş: ')+down+' · '+phrase('Open equals close: ','Açılış = kapanış: ')+equal,
        action.streaks===true?phrase('Direction compares each close with its own open. Flat candles and time gaps break a streak.',
          'Yönü her mumun kendi açılışına göre saydım. Eşit kapanışlar ve zaman boşlukları seriyi keser.'):null,
        action.streaks===true&&breaks?phrase('Time discontinuities: ','Zaman kopukluğu: ')+breaks:null,
        rows.length<count?phrase('Requested: ','İstenen: ')+count+phrase('; only counted the available candles.',
          '; yalnızca mevcut mumlar sayıldı.'):null,
      ].filter(Boolean).join('\n');
    }
    return [
      scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+feed+' · '+
        (window?((replay?phrase('Replay · ','Mum tekrarı · '):'')+
          phrase('Closed candles in the time window: ','Zaman penceresindeki kapanmış mumlar: ')):
          replay?phrase('Revealed replay candles: ','Tekrarda açığa çıkan kapanmış mumlar: '):
          phrase('Latest loaded closed candles: ','En son yüklü kapanmış mumlar: '))+rows.length+'.',
      window?phrase('Includes candles clipped by the price axis.','Fiyat ekseninde görünmeyenler de dahil.'):null,
      rows.length<count?phrase('Requested: ','İstenen: ')+count+phrase('; only the available rows are listed.',
        '; yalnızca mevcut kayıtlar listelendi.'):null,
      phrase('UTC opening · Open / High / Low / Close','UTC açılış · Açılış / En yüksek / En düşük / Kapanış'),
      ...rows.map(([time,...values])=>timeLabel(time)+' · '+values.slice(0,4).map(value=>priceText(value,scope.symbol)).join(' / '))
    ].filter(Boolean).join('\n');
  }
  if(id==='closed-candle-utc-diagnosis'){
    const scope=adamUtcTapeScope(),stamp=action.stamp;
    if(!scope||!Number.isSafeInteger(stamp)||stamp<=0||stamp>8.64e12)return no();
    let exact=null,at=-1,prior=null,next=null;
    if(!adamVerifyClosedTape(scope.end,(row,index)=>{
      const time=row[0];
      if(time===stamp){exact=row;at=index;return adamValidClosedOhlc(row);}
      if(time<stamp)prior=time;else if(next===null)next=time;
    }))return phrase('I could not verify the local candle sequence for that time.',
      'Bu saat için yerel mum kayıtlarını ve sırasını doğrulayamadım.');
    const replay=replayEnd!==null;
    const answer=(...lines)=>[scope.symbol+' · '+scope.interval+phrase('m',' dk')+
      ' · '+timeLabel(stamp),...lines].filter(Boolean).join('\n');
    if(exact){
      const window=adamVerifiedClosedChartWindow(chartFrame);
      return answer(replay?phrase('The closed candle is already revealed in replay.',
        'Kapanmış mum tekrarda açığa çıkmış.'):phrase('The closed candle is loaded.','Kapanmış mum yüklü.'),
      window&&(at<window.first||at>=window.last)?phrase('It is outside the current chart time window.',
        'Şu an grafiğin zaman penceresinin dışında.'):null);
    }
    if(replay&&next===null)return answer(phrase('That time is beyond the currently revealed replay candles.',
      'Bu saat tekrarda şu an açığa çıkan mumların sonrasına denk geliyor.'));
    if(!replay&&stamp>Math.floor(Date.now()/1000))return answer(
      phrase('That opening time is in the future.','Bu açılış saati gelecekte.'));
    if(!replay&&currentOpenCandle()?.[0]===stamp)return answer(
      phrase('The candle is still forming and has no confirmed close.',
        'Mum henüz oluşuyor; doğrulanmış kapanışı yok.'));
    if(prior===null||next===null){
      const bound=prior??next;
      return answer(phrase('That time is outside the currently available candle range.',
        'Bu saat mevcut mum aralığının dışında.'),
        (prior===null?phrase('Earliest available opening: ','Mevcut en eski açılış: '):
          phrase('Latest available opening: ','Mevcut en son açılış: '))+timeLabel(bound)+'.');
    }
    return answer(phrase('No accepted candle opens at that exact time.',
        'Tam bu saatte açılan doğrulanmış bir mum kaydı yok.'),
      phrase('Adjacent recorded openings: ','Komşu kayıtların açılışları: ')+timeLabel(prior)+' → '+timeLabel(next)+'.',
      next-prior===Number(scope.interval)*60?phrase('Those two candle openings are one chart interval apart.',
        'Bu iki açılış arasında tam bir grafik zaman dilimi var.'):
        phrase('The local records do not establish the reason for the gap.',
          'Yerel veriler bu boşluğun nedenini doğrulamıyor.'));
  }
  if(id==='closed-candle-utc'){
    const scope=adamUtcTapeScope(),stamp=action.stamp;
    if(!scope||!Number.isSafeInteger(stamp)||stamp<1||stamp>8.64e12)return no();
    const {symbol,interval,end}=scope,now=Math.floor(Date.now()/1000);
    const invalid=()=>phrase('I could not verify the loaded candle records at that time.',
      'Bu saat için yüklü mum kayıtlarını doğrulayamadım.');
    const found=adamClosedCandleAt(stamp,end);
    if(found.kind==='invalid')return invalid();
    if(found.kind==='missing'){
      if(replayEnd!==null)return phrase('No revealed closed candle opens at that exact UTC time.',
        'Tekrarda bu UTC saatinde açılan kapanmış bir mum henüz görünmüyor.');
      if(stamp>now)return phrase('That UTC time is in the future; there is no closed candle to read.',
        'Bu UTC saati gelecekte; okunacak kapanmış bir mum yok.');
      if(currentOpenCandle()?.[0]===stamp)return phrase('The candle at that UTC time is still forming.',
        'Bu UTC saatindeki mum henüz oluşuyor; kapanmış değerleri yok.');
      return phrase('No loaded closed candle opens at that exact UTC time. I did not use a nearby candle.',
        'Bu UTC saatinde açılan yüklü ve kapanmış bir mum yok. Yakındaki mumu kullanmadım.');
    }
    const [,open,high,low,close]=found.row;
    return [
      symbol+' · '+interval+phrase('m',' dk')+' · '+(source==='CSV'?phrase('Local CSV','Yerel CSV'):source),
      phrase('Closed candle opening: ','Kapanmış mumun açılış zamanı: ')+timeLabel(stamp)+'.',
      phrase('Open: ','Açılış: ')+priceText(open,symbol)+' · '+phrase('High: ','En yüksek: ')+priceText(high,symbol)+
        ' · '+phrase('Low: ','En düşük: ')+priceText(low,symbol)+' · '+phrase('Close: ','Kapanış: ')+priceText(close,symbol)
    ].join('\n');
  }
  if(id==='chart-horizontal-limits'){
    const scope=adamHorizontalResetScope();
    if(!scope)return phrase('I cannot verify horizontal zoom changes in this chart state.',
      'Bu grafik durumunda yatay yakınlaştırma değişikliğini doğrulayamıyorum.');
    const {min,max}=adamHorizontalZoomLimits(scope);
    return [
      max>=min?phrase('Keeping the current chart position: ','Grafiğin konumunu koruyarak: ')+
        (min===max?String(max):min+'–'+max)+phrase(' candles.',' mum.'):
        phrase('No supported candle count would preserve the current position.',
          'Grafiğin bu konumunu koruyacak desteklenen bir mum sayısı yok.'),
      phrase('Current window: ','Şu anki pencere: ')+scope.window+phrase(' candles.',' mum.')+
        ' '+phrase('Selected preset: ','Seçili hazır ayar: ')+scope.preset+phrase(' candles.',' mum.'),
      scope.override!==null&&scope.offset>Math.max(0,scope.length-scope.preset)?phrase(
        'Restoring the preset now would move the chart.',
        'Hazır ayara şimdi dönmek grafiğin konumunu kaydırır.'):null
    ].filter(Boolean).join('\n');
  }
  if(id==='chart-window-capacity'){
    const frame=chartFrame,window=adamVerifiedClosedChartWindow(frame);
    if(!window)return no();
    const drawn=frame.visibleCandles?.closed;
    const hasCandles=['candles','hollow','heikin'].includes(chartType);
    return [
      (replayEnd!==null?phrase('Replay · ','Mum tekrarı · '):'')+
        phrase('Horizontal window setting: ','Yatay pencere ayarı: ')+window.capacity+phrase(' candles.',' mum.'),
      phrase('Closed candles within that time window: ','Bu zaman penceresindeki kapanmış mum: ')+(window.last-window.first)+'.',
      hasCandles&&Number.isSafeInteger(drawn)&&drawn>=0&&drawn<=frame.closedCount?
        phrase('Closed candles visible at the current price scale: ','Bu fiyat ölçeğinde görünen kapanmış mum: ')+drawn+'.':null
    ].filter(Boolean).join('\n');
  }
  if(id==='chart-window-offset'){
    const frame=chartFrame,window=adamVerifiedClosedChartWindow(frame);
    if(!window)return no();
    const end=replayEnd??bars.length,baseline=bars[end-1]?.[0],right=frame.times[frame.closedCount-1];
    const count=end-window.last;
    if(!Number.isSafeInteger(baseline)||baseline>Math.floor(Date.now()/1000)||baseline>8.64e12||
      (count===0?baseline!==right:baseline<=right))return no();
    const scope=replayEnd===null?phrase('Latest loaded closed candle','En son yüklü kapanmış mum'):
      phrase('Latest revealed replay candle','Tekrarda en son açığa çıkan mum');
    return [
      count?phrase('The chart window is behind by ','Grafik penceresi geride: ')+count+phrase(' closed candles.',' kapanmış mum.'):
        phrase('At the right edge: 0 closed candles behind.','Grafik penceresi en sağda: 0 mum geride.'),
      phrase('Last closed candle in the window: ','Penceredeki son kapanmış mum: ')+timeLabel(right)+'.',
      scope+': '+timeLabel(baseline)+'.',
      phrase('This measures chart position, not elapsed time or feed delay.',
        'Bu, grafiğin konumu; geçen süreyi veya veri gecikmesini göstermez.')
    ].join('\n');
  }
  if(id==='chart-window-time-gaps'){
    const scope=adamUtcTapeScope(),window=adamVerifiedClosedChartWindow(chartFrame);
    if(!scope||!window)return no();
    const candles=bars.slice(window.first,window.last),count=candles.length;
    const header=(replayEnd!==null?phrase('Replay · ','Mum tekrarı · '):'')+scope.symbol+' · '+
      scope.interval+phrase('m',' dk')+' · '+count+
      phrase(' closed candles in the chart time window',' kapanmış mum, grafiğin zaman penceresinde');
    if(count<2)return header+'\n'+phrase('At least two closed candles are needed to check for time gaps.',
      'Zaman boşluğunu kontrol etmek için en az iki kapanmış mum gerekir.');
    const gaps=chartDiscontinuities(candles,scope.interval),last=gaps.at(-1);
    return [
      header,
      phrase('Time gaps inside the window: ','Pencere içindeki zaman boşluğu: ')+gaps.length+'.',
      last!==undefined?phrase('Latest gap, between candle openings: ','Son boşluğun iki yanındaki mum açılışları: ')+
        timeLabel(candles[last-1][0])+' → '+timeLabel(candles[last][0]):null,
      phrase('Only gaps between these closed candles are counted. This does not prove missing data.',
        'Yalnızca pencere içindeki kapanmış mumlar karşılaştırıldı. Bu sonuç eksik veri olduğunu kanıtlamaz.')
    ].filter(Boolean).join('\n');
  }
  if(id==='window-candle-extrema'){
    const window=adamVerifiedClosedChartWindow(chartFrame),symbol=currentSymbol()[0];
    if(!window||!symbol)return no();
    const summary=action.summary===true,scope=summary?adamUtcTapeScope():null;
    if(summary&&!scope)return no();
    let bottom=Infinity,top=-Infinity;
    for(let i=window.first;i<window.last;i++){
      const row=bars[i],open=row?.[1],high=row?.[2],low=row?.[3],close=row?.[4];
      if(![open,high,low,close].every(Number.isFinite)||high<Math.max(open,close)||low>Math.min(open,close))return no();
      bottom=Math.min(bottom,low);top=Math.max(top,high);
    }
    let lowLabel=priceText(bottom,symbol),highLabel=priceText(top,symbol);
    if(bottom!==top&&lowLabel===highLabel){lowLabel=String(bottom);highLabel=String(top);}
    const first=bars[window.first],last=bars[window.last-1];
    const opening=(row,value,label)=>label+priceText(row[value],symbol)+
      phrase(' (candle opened at ',' (mum açılışı: ')+timeLabel(row[0])+')';
    const feed=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
    return [
      (replayEnd!==null?phrase('Replay · ','Mum tekrarı · '):'')+symbol+' · '+
        (summary?scope.interval+phrase('m',' dk')+' · '+feed+' · ':'')+
        (window.last-window.first)+phrase(' closed candles in the chart time window',' kapanmış mum, grafiğin zaman penceresinde'),
      summary?opening(first,1,phrase('First opening price: ','İlk açılış fiyatı: '))+
        ' · '+opening(last,4,phrase('Last closing price: ','Son kapanış fiyatı: ')):null,
      phrase('Lowest: ','En düşük: ')+lowLabel+' · '+phrase('Highest: ','En yüksek: ')+highLabel,
      phrase('Original OHLC, including candles clipped by the price axis. The forming candle is excluded.',
        'Gerçek mum fiyatları; fiyat ekseninde görünmeyenler dahil, oluşan mum hariç.')
    ].filter(Boolean).join('\n');
  }
  if(id==='visible-candle-count'||id==='visible-candle-range'){
    const frame=chartFrame;
    if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||
      String(byId('lens')?.value)!==String(loadedInterval)||frame?.scaleScope!==adamPriceScaleScope())return no();
    if(!['candles','hollow','heikin'].includes(chartType))return phrase(
      'This chart style does not draw candlesticks.','Bu grafik türünde mum çizilmiyor.');
    const counts=frame.visibleCandles;
    if(!counts)return no();
    const {closed,forming}=counts;
    const context=chartType==='heikin'?phrase('Visible Heikin Ashi candles','Görünür Heikin Ashi mumları'):
      phrase('Visible chart candles','Grafikte görünen mumlar');
    if(id==='visible-candle-range'){
      if(!adamVerifiedClosedChartWindow(frame))return no();
      const {firstClosed,lastClosed}=counts;
      if(closed&&(!Number.isInteger(firstClosed)||!Number.isInteger(lastClosed)||firstClosed<0||
        lastClosed<firstClosed||lastClosed>=frame.closedCount))return no();
      return [
        (replayEnd!==null?phrase('Replay · ','Mum tekrarı · '):'')+context,
        closed?phrase('Visible closed candle openings: ','Görünen kapanmış mumların açılışları: ')+
          timeLabel(frame.times[firstClosed])+(firstClosed===lastClosed?'':' → '+timeLabel(frame.times[lastClosed])):
          phrase('No closed candle is visible at this price scale.','Bu fiyat ölçeğinde kapanmış mum görünmüyor.'),
        forming?phrase('Forming candle opens at: ','Oluşan mumun açılışı: ')+timeLabel(frame.times[frame.closedCount]):null
      ].filter(Boolean).join('\n');
    }
    if(action.closedOnly)return context+' · '+phrase('closed: ','kapanmış: ')+closed;
    return context+': '+(closed+forming)+' · '+phrase('Closed: ','Kapanmış: ')+closed+
      (forming?' · '+phrase('Forming: ','Oluşan: ')+forming:'');
  }
  if(id==='price-scale-status'||id==='price-scale-check'||id==='price-axis-range'){
    const verifiedFrame=()=>{
      const frame=chartFrame;
      if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||
        String(byId('lens')?.value)!==String(loadedInterval)||!frame?.count||
        frame.scaleScope!==adamPriceScaleScope()||frame.manualScale!==Boolean(manualPriceRange)||
        !Number.isFinite(frame.min)||!Number.isFinite(frame.max)||!(frame.max>frame.min)||
        (manualPriceRange&&(frame.min!==manualPriceRange.min||frame.max!==manualPriceRange.max)))return null;
      return frame;
    };
    const before=verifiedFrame();
    if(!before)return no();
    const automatic=phrase('The price scale adjusts automatically.','Fiyat ölçeği otomatik ayarlanıyor.');
    if(id==='price-axis-range'){
      const symbol=currentSymbol()[0];
      if(!symbol||!['biquote','Kraken','CSV'].includes(source)||byId('pair-compare')?.open||
        !(before.right>before.left)||!(before.bottom>before.top))return no();
      let lower=priceText(before.min,symbol),upper=priceText(before.max,symbol);
      // If the symbol's display precision collapses the range, keep its two bounds distinct.
      if(lower===upper){
        lower=String(before.min);upper=String(before.max);
      }
      return [
        (replayEnd!==null?phrase('Replay · ','Mum tekrarı · '):'')+symbol+' · '+
          phrase('Visible price axis: ','Görünen fiyat ekseni: ')+lower+' → '+upper+
          ' ('+(before.manualScale?phrase('manual','elle ayarlı'):phrase('automatic','otomatik'))+').',
        phrase('These are the axis bounds, not candle lows and highs.',
          'Bunlar eksen sınırları; mumların en düşük ve en yüksek fiyatları değil.')
      ].join('\n');
    }
    if(id==='price-scale-status')return before.manualScale?
      phrase('The price scale is set manually.','Fiyat ölçeği elle ayarlanmış.'):automatic;
    if(marketDrawings.get().mode)return no();
    if(!before.manualScale)return phrase('The price scale was already automatic.','Fiyat ölçeği zaten otomatikti.');
    const owner=()=>objectTreeCurrentKey(adamPriceScaleScope());
    const key=owner();
    const result=changeChartAppearance('resetScale');
    const after=verifiedFrame();
    if(result?.kind!=='changed'||owner()!==key||!after||after===before||after.manualScale)return phrase(
      'I could not verify automatic scaling on the same chart.',
      'Aynı grafikte otomatik ölçeği doğrulayamadım.');
    return phrase('I reset the scale and verified it.','Fiyat ölçeğini sıfırladım ve doğruladım.')+'\n'+automatic;
  }
  if(id==='replay-start-diagnosis'){
    if(pairWorkspace?.isOpen())return phrase('Replay needs one main chart. The paired comparison is open.',
      'Mum tekrarı tek ana grafikte çalışır. Şu anda eş grafik açık.');
    if(view!=='bars')return phrase('This is not a candle chart view, so replay cannot start here.',
      'Bu görünüm mum grafiği değil; burada mum tekrarı başlamaz.');
    if(state==='loading'||String(byId('lens')?.value)!==String(loadedInterval))
      return phrase('The selected candle window is not ready. I have not started replay.',
        'Seçili mum aralığı henüz hazır değil. Tekrarı başlatmadım.');
    if(state!=='ready')return phrase('The candle window is not ready. I cannot verify why a previous attempt did not start.',
      'Mum verisi hazır değil. Önceki denemenin neden başlamadığını doğrulayamadım.');
    if(bars.length<13)return phrase('Replay needs at least 13 loaded candles. Loaded: ',
      'Mum tekrarı için en az 13 yüklü mum gerekir. Yüklü mum: ')+bars.length+'.';
    const scope=adamReplaySpeedScope();
    if(!scope)return phrase('The replay controls and chart state could not be verified together. No change was made.',
      'Grafik durumu ve mum tekrarı kontrolleri uyuşmuyor veya doğrulanamadı. Değişiklik yapmadım.');
    if(scope.playing)return phrase('Replay is currently playing. I have not changed its position.',
      'Mum tekrarı şu anda oynuyor. Konumunu değiştirmedim.');
    if(scope.play.disabled||scope.play.getAttribute('aria-disabled')==='true')
      return phrase('The replay play button is disabled on this chart.','Bu grafikte mum tekrarının oynatma düğmesi devre dışı.');
    const selected=adamReplaySpeedOptions(scope.select).get(Number(scope.option?.value));
    if(!selected||selected!==scope.option)
      return phrase('The selected replay speed could not be verified. Check the enabled choices before starting.',
        'Seçili mum tekrarı hızını doğrulayamadım. Başlatmadan önce kullanılabilir hızları kontrol et.');
    if(scope.replayEnd===null)return phrase('Replay is not active. I see no verified blocker now; I cannot determine what happened on an earlier attempt.',
      'Mum tekrarı etkin değil. Şu an doğrulanmış bir engel görünmüyor; önceki denemede ne olduğunu söyleyemem.');
    if(scope.cursor===scope.length)return phrase('Replay has already reached the last loaded candle.',
      'Mum tekrarı yüklü son muma ulaşmış; ilerleyecek başka yüklü mum yok.');
    return phrase('Replay is paused, not blocked by missing candles at this position.',
      'Mum tekrarı duraklatılmış; bu konumda ilerleyebileceği yüklü mumlar var.');
  }
  if(id==='replay-help'){
    const scope=adamReplaySpeedScope();
    if(!scope)return phrase('Replay controls are not verified here. Open a single candle chart with enough data, then ask again.',
      'Bu görünümde mum tekrarı kontrollerini doğrulayamadım. Yeterli mum verisi olan tek grafiği açıp tekrar sor.');
    const rows=[phrase('Mum tekrarı (candle replay):','Mum tekrarı komutları:')];
    if(scope.replayEnd===null)rows.push(phrase('Start: “Mum tekrarını başlat”.','Başlat: “Mum tekrarını başlat”.'));
    else{
      if(scope.playing)rows.push(phrase('Pause: “Mum tekrarını duraklat”.','Duraklat: “Mum tekrarını duraklat”.'));
      else if(scope.cursor<scope.length)rows.push(phrase('Resume: “Mum tekrarını oynat”.','Sürdür: “Mum tekrarını oynat”.'));
      if(scope.cursor>12)rows.push(phrase('Back one candle: “Mum tekrarında bir mum geri git”.',
        'Bir mum geri: “Mum tekrarında bir mum geri git”.'));
      if(scope.cursor<scope.length)rows.push(phrase('Forward one candle: “Mum tekrarında bir mum ileri git”.',
        'Bir mum ileri: “Mum tekrarında bir mum ileri git”.'));
      if(scope.source!=='CSV')rows.push(phrase('Return to latest loaded candles: “Canlıya dön”.',
        'Son piyasa mumlarına dön: “Canlıya dön”.'));
    }
    rows.push(phrase('Read only: “List replay speeds” or “How many candles can I go back in replay?”',
      'Sadece bilgi: “Mum tekrarında hangi hızlar var?” veya “Mum tekrarında kaç mum geriye gidebilirim?”'));
    const examples=[...adamReplaySpeedOptions(scope.select).keys()].filter(ms=>ms<1e9);
    const currentSpeed=Number(scope.option?.value),example=examples.find(ms=>ms!==currentSpeed)??examples[0];
    if(!scope.playing&&example!==undefined){
      const trNumber=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3,useGrouping:false}).format(example/1000);
      const enNumber=new Intl.NumberFormat('en-GB',{maximumFractionDigits:3,useGrouping:false}).format(example/1000);
      rows.push(phrase('Change the speed, without starting playback: “Set replay speed to '+enNumber+' seconds per candle”.',
        'Oynatmayı başlatmadan hız seç: “Mum tekrarı hızını '+trNumber+' saniye yap”.'));
    }else if(scope.playing)rows.push(phrase('Pause before changing speed in chat.',
      'Sohbetten hızı değiştirmeden önce tekrarın duraklatılması gerekir.'));
    return rows.join('\n');
  }
  if(id==='replay-speed-options'){
    const scope=adamReplaySpeedScope();
    if(!scope)return phrase('I could not verify the replay speed choices.',
      'Mum tekrarındaki hız seçeneklerini doğrulayamadım.');
    const options=adamReplaySpeedOptions(scope.select);
    if(!options.size)return phrase('There are no verified selectable replay speeds.',
      'Doğrulanmış seçilebilir mum tekrarı hızı yok.');
    const unit=phrase(' s per candle',' sn/mum');
    const available=[...options.keys()].map(ms=>adamReplaySeconds(ms)).join(' · ')+unit+'.';
    const selected=options.get(Number(scope.option?.value))===scope.option&&scope.option;
    return phrase('Selectable replay speeds: ','Seçilebilir mum tekrarı hızları: ')+available+'\n'+
      (selected?phrase('Selected: ','Seçili: ')+adamReplaySeconds(Number(selected.value))+unit+'.':
        phrase('I could not verify the selected speed.','Seçili hızı doğrulayamadım.'));
  }
  if(id==='replay-speed-status'){
    if(view!=='bars'||state!=='ready'||bars.length<13||pairWorkspace?.isOpen()||
      !['biquote','Kraken','CSV'].includes(source)||String(byId('lens')?.value)!==String(loadedInterval))return no();
    const controls=byId('replay'),selector=byId('replay-speed'),play=byId('replay-play');
    const option=selector?.selectedOptions?.[0],value=selector?.value,label=option?.label?.trim();
    const ms=Number(value),playing=replayTimer!==null;
    if(!controls?.contains(selector)||controls.hidden||selector.tagName!=='SELECT'||selector.multiple||
      selector.disabled||!option?.selected||option.disabled||option.hidden||option.parentElement?.disabled||!label||
      option.value!==value||!/^\d{1,10}$/.test(value)||!Number.isSafeInteger(ms)||ms<=0||ms>2147483647||
      play?.getAttribute('aria-pressed')!==String(playing)||
      (replayEnd!==null&&(!Number.isInteger(replayEnd)||replayEnd<12||replayEnd>bars.length))||
      (playing&&(replayEnd===null||replayEnd===bars.length)))return phrase(
        'I could not verify the selected replay speed.','Seçili mum tekrarı hızını doğrulayamadım.');
    const seconds=new Intl.NumberFormat(phrase('en-GB','tr-TR'),{maximumFractionDigits:3}).format(ms/1000);
    const mode=playing?phrase('Replay is playing.','Mum tekrarı oynuyor.'):
      replayEnd===null?phrase('Replay is not active.','Mum tekrarı etkin değil.'):
        replayEnd===bars.length?phrase('Replay has reached the end.','Mum tekrarı sona ulaştı.'):
          phrase('Replay is paused.','Mum tekrarı duraklatılmış.');
    return phrase('Selected replay speed: ','Seçili mum tekrarı hızı: ')+label+' · '+seconds+
      phrase(' s per candle (configured). ',' sn/mum (ayar değeri). ')+mode;
  }
  if(id==='replay-cursor-status'||id==='replay-back-limit'){
    if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||
        !['biquote','Kraken','CSV'].includes(source)||String(byId('lens')?.value)!==String(loadedInterval))return no();
    if(replayEnd===null)return phrase('Replay is not active. I did not move the chart.',
      'Mum tekrarı etkin değil. Grafiği ilerletmedim.');
    const slider=byId('replay-position');
    const cannotVerify=()=>phrase('I could not verify the current replay position.',
      'Mum tekrarındaki konumu doğrulayamadım.');
    if(!Number.isInteger(replayEnd)||replayEnd<12||replayEnd>bars.length||byId('replay')?.hidden!==false||
        Number(slider?.value)!==replayEnd||Number(slider?.max)!==bars.length)return cannotVerify();
    const openedAt=bars[replayEnd-1]?.[0];
    if(!Number.isSafeInteger(openedAt)||openedAt<=0||openedAt>8.64e12)return cannotVerify();
    if(id==='replay-back-limit'){
      const controls=byId('replay'),back=byId('step-back'),minimum=Number(slider?.min);
      const earliest=bars[minimum-1]?.[0],oldestLoaded=bars[0]?.[0];
      if(slider?.type!=='range'||slider.disabled||!controls.contains(slider)||
         (slider.step&&!/^(?:1|1\.0+)$/.test(slider.step))||minimum!==12||!controls.contains(back)||
         back?.tagName!=='BUTTON'||back.disabled!==(replayEnd===minimum)||!Number.isSafeInteger(earliest)||
         !Number.isSafeInteger(oldestLoaded)||oldestLoaded<=0||earliest<=oldestLoaded||earliest>openedAt)
        return cannotVerify();
      const available=replayEnd-minimum;
      return [
        phrase('Candles you can step back in loaded replay: ','Yüklü tekrarda geri gidebileceğin mum: ')+available+'.',
        phrase('Earliest reachable candle opened at: ','Gidilebilen ilk mumun açılış zamanı: ')+timeLabel(earliest)+'.',
        phrase('Oldest loaded candle opened at: ','Yüklenen en eski mumun açılış zamanı: ')+timeLabel(oldestLoaded)+'.'
      ].join('\n');
    }
    const remaining=bars.length-replayEnd;
    const count=phrase('Loaded candles left: ','Yüklü veri içinde kalan mum: ')+remaining+'.';
    const stamp=phrase('Opening time of the candle at the replay cursor: ','Tekrar konumundaki mumun açılış zamanı: ')+timeLabel(openedAt)+'.';
    const finish=remaining===0?phrase('The replay reached the last loaded candle.','Tekrar, yüklü son muma ulaştı.'):'';
    return [count,stamp,finish].filter(Boolean).join('\n');
  }
  if(id==='replay-status'||id==='replay-pause-check'){
    if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||
      !Number.isInteger(chartOffset)||chartOffset<0)return no();
    const replay=replayEnd!==null,playing=replayTimer!==null;
    if((replay&&(!Number.isInteger(replayEnd)||replayEnd<12||replayEnd>bars.length))||
      (playing&&(!replay||replayEnd===bars.length)))return no();
    if(id==='replay-pause-check'){
      if(marketDrawings.get().mode||String(byId('lens')?.value)!==String(loadedInterval))return no();
      if(replay&&replayEnd<bars.length){
        const button=byId('replay-play');
        if(!button||button.getAttribute('aria-pressed')!==String(playing))return no();
        const position=phrase('Replay position: ','Tekrar konumu: ')+replayEnd+'/'+bars.length;
        if(!playing)return phrase('Replay was already paused.','Mum tekrarı zaten duraklatılmıştı.')+'\n'+position;
        const owner=()=>objectTreeCurrentKey(adamPriceScaleScope());
        const key=owner(),currentBars=bars,count=bars.length;
        stopReplay({storePaperOutcomes:false});
        if(replayTimer!==null||bars!==currentBars||bars.length!==count||owner()!==key||
          view!=='bars'||state!=='ready'||String(byId('lens')?.value)!==String(loadedInterval)||
          pairWorkspace?.isOpen()||byId('replay-play')!==button||button.getAttribute('aria-pressed')!=='false'){
          return phrase('I could not verify the pause at the same replay position.',
            'Aynı tekrar konumunda duraklamayı doğrulayamadım.');
        }
        return phrase('I paused replay without moving the cursor.','Mum tekrarını konumu değiştirmeden duraklattım.')+'\n'+position;
      }
    }
    const mode=replay?(playing?phrase('Candle replay is playing.','Mum tekrarı oynuyor.'):
      replayEnd===bars.length?phrase('Replay finished; replay mode is still active.','Mum tekrarı bitti; grafik hâlâ tekrar modunda.'):
        phrase('Candle replay is paused.','Mum tekrarı duraklatılmış.')):
      phrase('Candle replay is inactive.','Mum tekrarı etkin değil.');
    const position=replay?phrase('Replay position: ','Tekrar konumu: ')+replayEnd+'/'+bars.length:
      action.kind==='replay'&&byId('replay')?.open?
        phrase('The controls are open; replay has not started.','Kontroller açık ama mum tekrarı çalışmıyor.'):null;
    const history=source==='CSV'?phrase('Source: local CSV archive, not live.','Kaynak yerel CSV arşivi; canlı piyasa verisi değil.'):
      chartOffset>0?phrase('The chart is scrolled back to older candles.','Grafik eski mumlara kaydırılmış.'):
        !replay&&action.kind==='position'?phrase('The view is at the latest loaded candles; this does not verify feed freshness.',
          'Görünüm yüklü son mumlarda; bu, verinin canlı olduğunu doğrulamaz.'):null;
    return [mode,position,history].filter(Boolean).join('\n');
  }
  if(id==='chart-reset-explain'){
    return [
      phrase('There are two different resets. I have not run either.',
        'İki ayrı sıfırlama var. Henüz hiçbirini yapmadım.'),
      phrase('Chart view reset clears manual zoom and price scaling and goes to the latest candles in that view.',
        'Grafik görünümünü sıfırlamak elle yapılan yakınlaştırmayı ve fiyat ölçeği ayarını kaldırıp o görünümdeki son mumlara döner.'),
      phrase('Appearance preferences reset restores display options such as colors, grid and time zone. Ask what would change if you reset appearance settings to see your exact values.',
        'Görünüm ayarlarını sıfırlamak renkleri, ızgarayı ve saat dilimi gibi tercihleri varsayılana döndürür. Değerlerini görmek için “Görünüm ayarlarını sıfırlarsam ne değişir?” diye sor.')
    ].join('\n');
  }
  if(id==='appearance-color-help'){
    const examples={gridColor:['Set grid color to gray','Izgara rengini gri yap'],
      axisText:['Set axis text color to white','Eksen yazı rengini beyaz yap'],
      axisBackground:['Set axis background color to black','Eksen arka planını siyah yap']};
    const key=action.key??'gridColor';
    if(!Object.hasOwn(examples,key)||!Array.isArray(action.palette))return no();
    const names=action.palette.map(([tr,en])=>phrase(en.join('/'),tr));
    return [
      phrase('Supported chart color names: ','Desteklenen grafik renk adları: ')+names.join(', ')+'.',
      phrase('Targets: grid, axis text and axis background. For a custom shade, use #RRGGBB.',
        'Izgara, eksen yazısı ve eksen arka planı için kullanabilirsin. Özel bir ton için #RRGGBB yaz.'),
      phrase('Example: ','Örnek: ')+'“'+phrase(...examples[key])+'”.'
    ].join('\n');
  }
  if(['appearance-status','appearance-differences','appearance-color-status','appearance-default-status','appearance-reset-explain'].includes(id)){
    if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen())return no();
    const labels={
      axisLabelSize:['Axis text size','Eksen yazı boyutu'],zone:['Time axis zone','Zaman ekseni saat dilimi'],
      horizontalGrid:['Horizontal grid','Yatay ızgara'],verticalGrid:['Vertical grid','Dikey ızgara'],
      priceLine:['Last price line','Son fiyat çizgisi'],priceLabel:['Last price label','Son fiyat etiketi'],
      watermark:['Symbol watermark','Sembol filigranı'],ohlc:['OHLC values','OHLC değerleri'],
      candleChange:['Candle change','Mum değişimi'],smaLegend:['SMA legend','SMA açıklaması'],
      gridColor:['Grid color','Izgara rengi'],axisText:['Axis text color','Eksen metin rengi'],
      axisBackground:['Axis background','Eksen arka planı']
    };
    const format=(key,value)=>typeof value==='boolean'?(value?phrase('On','Açık'):phrase('Off','Kapalı')):
      key==='axisLabelSize'?value+' px':value;
    if(id==='appearance-default-status'){
      const {key}=action;
      if(!['gridColor','axisText','axisBackground','axisLabelSize'].includes(key)||
        byId('pair-compare')?.open||String(byId('lens')?.value)!==String(loadedInterval))return no();
      const standard=normalizeAppearance()[key],current=appearancePrefs.read()[key];
      if(current!==chartAppearance?.[key]||normalizeAppearance({[key]:current})[key]!==current)
        return phrase('I could not verify the active setting.','Etkin ayarı doğrulayamadım.');
      return phrase(...labels[key])+': '+phrase('current ','şu an ')+format(key,current)+' · '+
        phrase('default ','varsayılan ')+format(key,standard)+
        (current===standard?phrase(' (matches).',' (aynı).'):phrase(' (different).',' (farklı).'));
    }
    if(id==='appearance-color-status'){
      if(!['gridColor','axisText','axisBackground'].includes(action.key)||
        String(byId('lens')?.value)!==String(loadedInterval))return no();
      const active=appearancePrefs.read(),keys=action.key==='gridColor'?
        [action.key,'horizontalGrid','verticalGrid']:[action.key];
      const color=active[action.key];
      if(!/^#[0-9a-f]{6}$/.test(color)||!keys.every(key=>active[key]===chartAppearance?.[key]))
        return phrase('I could not verify the current chart color.','Grafiğin etkin rengini doğrulayamadım.');
      const value=phrase(...labels[action.key])+': '+color;
      return action.key==='gridColor'&&!active.horizontalGrid&&!active.verticalGrid?value+'\n'+phrase(
        'This color is configured, but both grid axes are currently off.',
        'Bu renk ayarlı, ancak yatay ve dikey ızgara kapalı.'):value;
    }
    if(id==='appearance-differences'||id==='appearance-reset-explain'){
      if(String(byId('lens')?.value)!==String(loadedInterval))return no();
      const defaults=normalizeAppearance(),active=appearancePrefs.read();
      const keys=Object.keys(defaults);
      if(!keys.every(key=>Object.hasOwn(labels,key)&&Object.hasOwn(active,key)&&active[key]===chartAppearance?.[key]))
        return phrase('I could not verify the current chart appearance settings.',
          'Grafiğin etkin görünüm ayarlarını doğrulayamadım.');
      const changed=keys.filter(key=>active[key]!==defaults[key]);
      if(id==='appearance-reset-explain'){
        const effects=changed.length?[
          phrase('Resetting appearance would change these settings:','Görünüm ayarları sıfırlanırsa şunlar değişir:'),
          ...changed.map(key=>phrase(...labels[key])+': '+format(key,active[key])+' → '+format(key,defaults[key]))
        ]:[phrase('Appearance settings already match the defaults.','Görünüm ayarları zaten varsayılan değerlerinde.')];
        return [...effects,phrase('Drawings, indicators and the chart timeframe are not reset. I have not reset anything.',
          'Çizimler, indikatörler ve grafik zaman dilimi sıfırlanmaz. Hiçbir şeyi değiştirmedim.')].join('\n');
      }
      if(!changed.length)return phrase('The chart appearance settings match the defaults.',
        'Grafik görünüm ayarları varsayılanlarla aynı.');
      return phrase('Appearance settings that differ from defaults:','Varsayılandan farklı görünüm ayarları:')+'\n'+
        changed.map(key=>phrase(...labels[key])+': '+format(key,active[key])+
          ' ('+phrase('default: ','varsayılan: ')+format(key,defaults[key])+')').join('\n');
    }
    const read=key=>{
      if(!Object.hasOwn(labels,key)||!Object.hasOwn(chartAppearance,key))return null;
      const value=chartAppearance[key];
      return phrase(...labels[key])+': '+format(key,value);
    };
    const rows=(action.key==='grid'?['horizontalGrid','verticalGrid']:[action.key]).map(read);
    if(rows.some(row=>row===null))return no();
    return phrase('Active chart settings','Etkin grafik ayarları')+'\n'+rows.join('\n');
  }
  if(id==='appearance-zone-options'){
    const names={UTC:['UTC','UTC'],'Europe/Istanbul':['Istanbul','İstanbul'],
      'Europe/London':['London','Londra'],'America/New_York':['New York','New York']};
    const zones=Array.isArray(action.zones)?action.zones.filter(zone=>
      Object.hasOwn(names,zone)&&normalizeAppearance({zone}).zone===zone):[];
    if(!zones.length)return no();
    const current=appearancePrefs.read().zone;
    const verified=view==='bars'&&state==='ready'&&bars.length&&!pairWorkspace?.isOpen()&&!byId('pair-compare')?.open&&
      String(byId('lens')?.value)===String(loadedInterval)&&zones.includes(current)&&chartAppearance?.zone===current;
    return [
      phrase('Chart time zones: ','Grafik saat dilimleri: ')+zones.map(zone=>phrase(...names[zone])).join(', ')+'.',
      verified?phrase('Current display: ','Şu an grafikte: ')+phrase(...names[current])+'.':
        phrase('The active display zone could not be verified.','Grafikte seçili saat dilimini doğrulayamadım.'),
      verified&&current==='Europe/Istanbul'?phrase('Example: “Set chart time zone to London”.','Örnek: “Saat dilimini Londraya al”.'):
        phrase('Example: “Set chart time zone to Istanbul”.','Örnek: “Saat dilimini İstanbula al”.'),
      phrase('This only affects chart labels. Candle records keep their UTC timestamps.',
        'Bu ayar yalnızca grafikteki saat etiketlerini değiştirir. Mum kayıtları UTC saatini korur.')
    ].join('\n');
  }
  if(id==='appearance-zone-verified'){
    const before=adamAppearanceEditSnapshot(),zone=action.value;
    const unchanged=()=>phrase('I could not verify the original chart. I did not change the time zone.',
      'İlk grafiği doğrulayamadım. Saat dilimini değiştirmedim.');
    if(!before||!action.initial||JSON.stringify(before)!==JSON.stringify(action.initial)||
      typeof zone!=='string'||normalizeAppearance({zone}).zone!==zone)return unchanged();
    if(!show()||JSON.stringify(adamAppearanceEditSnapshot())!==JSON.stringify(before))return unchanged();
    const result=changeChartAppearance('zone',zone),after=adamAppearanceEditSnapshot();
    if(!['changed','unchanged'].includes(result.kind)||!after||after.owner!==before.owner||
      JSON.stringify(after.prefs)!==JSON.stringify({...before.prefs,zone}))
      return phrase('I could not verify the time zone on the same chart.','Saat dilimini aynı grafikte doğrulayamadım.');
    return phrase('Chart time zone: ','Grafik saat dilimi: ')+zone+
      (result.kind==='changed'?'.':phrase(' (already set).',' (zaten seçili).'))+
      (result.saved===false?phrase(' Not saved for the next session.',' Sonraki oturum için kaydedilemedi.'):'');
  }
  if(id==='axis-label-size-step'||id==='axis-label-size-limits'){
    const min=normalizeAppearance({axisLabelSize:Number.MIN_SAFE_INTEGER}).axisLabelSize;
    const max=normalizeAppearance({axisLabelSize:Number.MAX_SAFE_INTEGER}).axisLabelSize;
    const valid=value=>Number.isInteger(value)&&value>=min&&value<=max;
    if(id==='axis-label-size-limits'){
      if(view!=='bars'||state!=='ready'||!bars.length||pairWorkspace?.isOpen()||byId('pair-compare')?.open||
        String(byId('lens')?.value)!==String(loadedInterval))return no();
      const current=appearancePrefs.read().axisLabelSize;
      if(!valid(current)||chartAppearance?.axisLabelSize!==current)return phrase(
        'I could not verify the active axis text size.','Etkin eksen yazı boyutunu doğrulayamadım.');
      return [
        phrase('Axis text size: ','Eksen yazı boyutu: ')+current+phrase(' px. Range: ',' px. Sınırlar: ')+min+'–'+max+' px.',
        phrase('To the upper limit: ','Üst sınıra: ')+(max-current)+
          phrase(' px · To the lower limit: ',' px · Alt sınıra: ')+(current-min)+' px.'
      ].join('\n');
    }

    const before=adamAppearanceEditSnapshot(),delta=action.delta;
    const unchanged=()=>phrase('The original chart or font size could not be verified. I did not change it.',
      'İlk grafiği ya da yazı boyutunu doğrulayamadım. Ayarı değiştirmedim.');
    if(!before||!action.initial||JSON.stringify(before)!==JSON.stringify(action.initial)||
      !Number.isSafeInteger(delta)||!delta||Math.abs(delta)>99)return unchanged();
    const current=before.prefs.axisLabelSize,target=current+delta;
    if(!valid(current))return unchanged();
    if(!valid(target))return phrase('Axis text is currently ','Eksen yazısı şu an ')+current+
      phrase(' px. The requested ', ' px. İstenen ')+target+
      phrase(' px is outside ',' px, ')+min+'–'+max+
      phrase(' px. I did not change it.',' px aralığının dışında. Ayarı değiştirmedim.');
    if(!show()||JSON.stringify(adamAppearanceEditSnapshot())!==JSON.stringify(before))return unchanged();
    const result=changeChartAppearance('axisLabelSize',target),after=adamAppearanceEditSnapshot();
    if(result.kind!=='changed'||!after||after.owner!==before.owner||
      JSON.stringify(after.prefs)!==JSON.stringify({...before.prefs,axisLabelSize:target}))
      return phrase('I could not verify the new axis text size on the same chart.',
        'Yeni eksen yazı boyutunu aynı grafikte doğrulayamadım.');
    return phrase('Axis text size: ','Eksen yazı boyutu: ')+current+' → '+target+' px.'+
      (result.saved===false?phrase(' Not saved for the next session.',' Sonraki oturum için kaydedilemedi.'):'');
  }
  if(id==='appearance-default-one'){
    const labels={gridColor:['Grid color','Izgara rengi'],axisText:['Axis text color','Eksen metin rengi'],
      axisBackground:['Axis background color','Eksen arka plan rengi'],axisLabelSize:['Axis text size','Eksen yazı boyutu']};
    const {key}=action;
    if(!Object.hasOwn(labels,key))return no();
    const before=adamAppearanceEditSnapshot();
    if(!before||!show()||JSON.stringify(adamAppearanceEditSnapshot())!==JSON.stringify(before))return no();
    const value=normalizeAppearance()[key],result=changeChartAppearance(key,value);
    if(!['changed','unchanged'].includes(result.kind)||result.settings?.[key]!==value||chartAppearance?.[key]!==value)
      return no();
    const label=phrase(...labels[key])+': '+value+(key==='axisLabelSize'?' px':'');
    const receipt=label+(result.kind==='changed'?phrase(' (restored to default).',' (varsayılana döndü).'):
      phrase(' (already at default).',' (zaten varsayılan).'));
    return result.saved===false?receipt+' '+phrase('Not saved for the next session.','Sonraki oturum için kaydedilemedi.'):receipt;
  }
  if(id==='appearance-reset-preview'||id==='appearance-reset-confirm'){
    const previous=runAdamWorkspace.pendingAppearanceReset;
    runAdamWorkspace.pendingAppearanceReset=null;
    const resetScope=()=>{
      if(view!=='bars'||state!=='ready'||!bars.length||marketDrawings.get().mode||pairWorkspace?.isOpen()||
        String(byId('lens')?.value)!==String(loadedInterval))return null;
      return JSON.stringify([objectTreeCurrentKey(adamPriceScaleScope()),appearancePrefs.read()]);
    };
    const scope=resetScope();
    if(!scope)return no();
    if(id==='appearance-reset-preview'){
      runAdamWorkspace.pendingAppearanceReset={scope,at:Date.now()};
      return phrase('This resets the chart appearance preferences in this browser. To continue on the same chart, type “Confirm visual preferences reset”. Nothing was changed.',
        'Bu tarayıcıdaki grafik görünüm tercihleri sıfırlanacak. Aynı grafikte devam etmek için “Görünüm tercihlerini sıfırlamayı onayla” yaz. Henüz değişiklik yapmadım.');
    }
    const age=previous?Date.now()-previous.at:Infinity;
    const stale=()=>phrase('No matching reset preview. Nothing was changed.',
      'Geçerli sıfırlama önizlemesi yok. Değişiklik yapmadım.');
    if(previous?.scope!==scope||age<0||age>90000)return stale();
    if(!show())return no();
    if(resetScope()!==scope)return stale();
    const result=changeChartAppearance('resetAppearance');
    return result.kind==='changed'?(result.saved===false?
      phrase('Appearance reset for this session only.','Görünümü bu oturum için sıfırladım; sonraki oturuma kaydedilemedi.'):
      phrase('Chart appearance preferences reset.','Grafik görünüm tercihlerini sıfırladım.')):no();
  }
  if(['appearance','appearance-grid','scale-reset','pin-current','replay'].includes(id)){
    if(view!=='bars'||state!=='ready'||!bars.length||marketDrawings.get().mode||pairWorkspace?.isOpen()||!show())return no();
    if(id==='appearance'||id==='appearance-grid'){
      const keys=id==='appearance-grid'?['horizontalGrid','verticalGrid']:[action.key];
      if(keys.some(key=>!['horizontalGrid','verticalGrid','watermark','ohlc','candleChange','smaLegend','priceLine','priceLabel','zone','axisLabelSize','gridColor','axisText','axisBackground'].includes(key)))return no();
      let changed=false,persisted=true;
      for(const key of keys){
        const result=changeChartAppearance(key,action.value);
        if(result.kind==='invalid'||result.settings?.[key]!==action.value)return no();
        changed ||= result.kind==='changed';persisted &&= result.saved!==false;
      }
      const result=changed?phrase('Chart setting updated.','Grafik ayarını değiştirdim.'):
        phrase('That setting was already selected.','Bu ayar zaten istediğin durumdaydı.');
      return persisted?result:result+' '+phrase('Not saved for the next session.','Sonraki oturum için kaydedilemedi.');
    }
    if(id==='scale-reset'){
      return changeChartAppearance('resetScale').kind==='changed'&&manualPriceRange===null?
        phrase('Price scale reset.','Fiyat ölçeğini sıfırladım.'):no();
    }
    if(id==='pin-current'){
      const button=byId('pin-symbol'),name=currentSymbol()[0];
      if(!button||button.disabled||typeof action.value!=='boolean')return no();
      if(watchlist.includes(name)===action.value)return name+' · '+(action.value?phrase('Already on the watchlist.','Zaten izleme listesinde.'):
        phrase('Not on the watchlist.','İzleme listesinde yok.'));
      button.click();
      if(currentSymbol()[0]!==name||watchlist.includes(name)!==action.value)return no();
      let saved=false;
      try{saved=JSON.parse(localStorage.getItem(watchKey)).includes(name)===action.value;}catch{}
      return name+' · '+(action.value?phrase('Added to watchlist.','İzleme listesine ekledim.'):
        phrase('Removed from watchlist.','İzleme listesinden çıkardım.'))+(saved?'':phrase(' Session only.',' Yalnızca bu oturumda.'));
    }
    const replay=byId('replay');
    if(!replay||replay.hidden||bars.length<13)return no();
    const before=replayEnd??bars.length;
    if(action.op==='open'){replay.open=true;return replay.open?phrase('Replay controls opened.','Mum tekrarı kontrollerini açtım.'):no();}
    if(action.op==='play'){
      replay.open=true;
      if(replayTimer===null)startReplay();
      return replayTimer!==null&&replayEnd!==null?phrase('Candle replay is playing.','Mum tekrarı oynuyor.'):no();
    }
    if(action.op==='pause'){
      if(replayTimer===null)return phrase('Replay is not playing.','Mum tekrarı zaten oynamıyor.');
      stopReplay();return replayTimer===null?phrase('Replay paused.','Mum tekrarını duraklattım.'):no();
    }
    if(action.op==='live'){
      if(source==='CSV')return phrase('This is a CSV chart, not a live market.','Bu grafik CSV; canlı piyasa grafiği değil.');
      moveReplay(bars.length,false,true);replay.open=false;
      return replayEnd===null&&replayTimer===null?phrase('Returned to the latest market candles.','Piyasanın son mumlarına döndüm.'):no();
    }
    if(!['back','forward'].includes(action.op)||replayEnd===null)return phrase('Start replay before stepping.','Tek tek ilerlemek için önce mum tekrarını başlat.');
    replay.open=true;
    moveReplay(before+(action.op==='back'?-1:1));
    return replayEnd===before?phrase('The replay is already at that boundary.','Mum tekrarı zaten o sınırda.'):
      action.op==='back'?phrase('Moved back one candle.','Bir mum geri aldım.'):phrase('Moved forward one candle.','Bir mum ilerlettim.');
  }
  if(['history','journal','validation','analysis'].includes(id)){
    const key=id==='analysis'?'analysis-panel':id;
    if(!drawerSections.some(s=>s.dataset.drawerPanel===key))return no();
    openChartDrawer(key);return reply(phrase(...adamTools[id]));
  }
  if(id==='reports'){chartReadingDock.showReports();return reply(phrase(...adamTools[id]));}
  if(id==='indicators'&&indicatorToolbar){indicatorToolbar.openFavorites(byId('question-input'));return reply(phrase(...adamTools[id]));}
  if(id==='alerts'){
    const panel=priceAlarmPanel?.element;
    if(!panel||panel.hidden)return no();
    chartReadingDock.showChart();panel.open=true;focusAdamPriceAlertForm();
    return phrase('Alert settings. No alert created.','Alarm ayarları. Alarm kurulmadı.');
  }
  if(['symbol','compare'].includes(id)){
    const target=id==='symbol'?byId('workspace-symbol-launch'):byId('open-pair-chart');
    if(!target||target.disabled)return no();
    chartReadingDock.showChart();target.click();return reply(phrase(...adamTools[id]));
  }
  if(view!=='bars'||!bars.length||state!=='ready'||marketDrawings.get().mode)return no();
  if(id==='period'){
    const lens=byId('lens');
    if(replayEnd!==null||source==='CSV'||![...lens.options].some(o=>!o.disabled&&o.value===action.interval))return no();
    if(lens.value!==action.interval){lens.value=action.interval;lens.dispatchEvent(new Event('change',{bubbles:true}));}
    chartReadingDock.showChart();return phrase('Timeframe selected · ','Seçilen zaman dilimi · ')+action.interval+phrase(' min',' dk');
  }
  if(['closer','wider','count','latest','reset'].includes(id)){
    if(id==='reset'){manualPriceRange=null;manualChartWindow=null;moveChart(0,{force:true});}
    else if(id==='latest')moveChart(0,{force:true});
    else{
      if(!getGestureFrame())return no();
      zoomVisibleCandles(id==='count'?action.count:chartWindow()*(id==='closer'?.7:1.4));
    }
    chartReadingDock.showChart();return reply(Math.min(chartWindow(),revealed().length)+phrase(' candles',' mum'));
  }
  const picker=byId('chart-types')?.querySelector('select');
  if(!picker||![...picker.options].some(o=>o.value===id))return no();
  picker.value=id;picker.dispatchEvent(new Event('change',{bubbles:true}));
  if(chartType!==id)return no();
  chartReadingDock.showChart();return reply(phrase(...adamTools[id]));
}

function adamExamples(mode){
  if(!adamStudyScope()||!analysis||state!=='ready')return [];
  const data=revealed(),end=data.length-chartOffset,first=Math.max(0,end-chartWindow())+(chartFrame?.rightSlots??0);
  const args=[analysis.marks,data,Number(loadedInterval)*60,first,end,Date.now()/1000];
  const block=verifiedBlock(...args);
  if(mode==='ob')return block?[block]:[];
  const results=structureExamples(...args).filter(e=>mode!=='smc'||e.type==='breaks');
  if(block)results.push(block);
  return results.sort((a,b)=>a.at-b.at);
}
function askStructure(mode='ict',actionReceipt=''){
  const examples=adamExamples(mode);
  if(!examples.length){
    chartQuestion={actionReceipt,workspaceReply:!adamStudyScope()?phrase('Open a market chart with closed candles.','Kapanmış mumları olan bir piyasa grafiği aç.'):
      mode==='ob'?phrase('No order block candidate in view. Try zooming out.','Görünen mumlarda emir bloğu adayı yok. Daha geniş bir aralığa bakabilirsin.'):
      phrase('No matching structure in the visible closed candles.','Görünen kapanmış mumlarda bu yapıyı bulamadım.')};
    renderChartAnswer();return;
  }
  const title=mode==='ob'?phrase('Order block candidate','Emir bloğu adayı'):mode==='both'?'ICT + SMC':mode.toUpperCase();
  const label=currentSymbol()[0]+' · '+title;
  const stamp=JSON.stringify(examples);
  const rows=examples.map(e=>(e.type==='ob'?(mode==='ob'?'':phrase('OB candidate','OB adayı')):e.label)+(e.side==='up'?' ↑  ':' ↓  ')+
    (e.low!==null?priceText(e.low)+' – ':'')+priceText(e.price));
  chartQuestion={studyOverlay:mode,actionReceipt,workspaceReply:[title,...rows].join('\n'),
    workspaceDetails:examples.map(e=>e.label+' · '+timeLabel(e.time)).join('\n')+'\n'+phrase('Closed candles. OB is a candidate only.','Kapanmış mumlar. OB yalnızca bir adaydır.')};
  startGuided({examples,label,verify:()=>JSON.stringify(adamExamples(mode))===stamp});
}

let adamAverage=null;
const layerHistory=createLayerHistory();
let layerMostRecent=false,lastAdamEdit=null;
function layerSnapshot(){
  const key=adamAverageKey();
  const custom=key&&adamAverage?.key===key?{type:adamAverage.type,periods:adamAverage.periods.slice()}:null;
  return {key,ids:[...enabled].sort(),preset:activePreset,custom};
}
function trackIndicatorEdit(before){
  lastAdamEdit=null;
  if(layerHistory.record(before,layerSnapshot()))layerMostRecent=true;
  const counter=byId('chart-layer-count');
  if(counter&&view==='bars'){
    const count=spotlight?1:enabled.size+(layerSnapshot().custom?1:0);
    counter.textContent=count+phrase(count===1?' active layer':' active layers',' aktif katman');
  }
  indicatorToolbar?.syncChanges?.();
}
function indicatorEditState(){
  const current=layerSnapshot();
  const ready=Boolean(current.key&&!spotlight&&String(byId('lens').value)===String(loadedInterval));
  return {custom:ready,current:current.custom,undo:ready&&layerHistory.matches('undo',current),redo:ready&&layerHistory.matches('redo',current),
    all:ready&&Object.keys(layerNames).some(id=>id!=='levels'&&!enabled.has(id)),
    none:ready&&(!!current.custom||[...enabled].some(id=>id!=='levels'))};
}
function applyIndicatorMix(action,before){
  const {layers,spec}=action;
  const stop=()=>({text:phrase('I could not apply the whole group. The previous setup is intact.',
    'Grubun tamamını uygulayamadım. Önceki düzen korundu.')});
  const next=new Set(before.ids),labels=[];
  for(const {id,enabled:show} of layers){
    if(!Object.hasOwn(layerNames,id)||id==='levels'||typeof show!=='boolean')return stop();
    const control=activeAdamLayerControl(id);
    if(!control.ready||control.actual!==control.before)return stop();
    if(control.before===show)continue;
    if(show)next.add(id);else next.delete(id);
    labels.push((show?'+ ':'− ')+phrase(...layerNames[id]));
  }
  const old=adamAverage;
  if(spec){
    if(!['BB','SMA','EMA'].includes(spec.type))return stop();
    if(spec.enabled){
      if(!Array.isArray(spec.periods)||![1,2].includes(spec.periods.length)||
        !spec.periods.every(n=>Number.isInteger(n)&&n>=2&&n<=200)||spec.type==='BB'&&spec.periods.length!==1)return stop();
      if(before.custom?.type!==spec.type||String(before.custom.periods)!==String(spec.periods)){
        adamAverage={key:before.key,type:spec.type,periods:spec.periods.slice(),painted:[]};
        labels.push('+ '+spec.type+' '+spec.periods.join(' / '));
      }
    }else if(before.custom?.type===spec.type&&(!spec.periods||String(spec.periods)===String(before.custom.periods))){
      adamAverage=null;
      labels.push('− '+spec.type);
    }
  }
  if(!labels.length)return {satisfied:true,text:phrase('No change needed.','Düzen zaten istediğin gibi.')};
  const restore=()=>{adamAverage=old;syncAdamLayers(before.ids,before.preset);};
  try{
    syncAdamLayers(next,'');
    const drawn=!spec?.enabled||adamAverage?.painted?.length>0&&adamAverage.painted.every(Boolean);
    if(!drawn||layers.some(x=>activeAdamLayerControl(x.id).actual!==x.enabled)){
      restore();return stop();
    }
  }catch(error){restore();throw error;}
  trackIndicatorEdit(before);
  chartReadingDock?.recordVerified?.(phrase('Layer state verified.','Grafikteki katmanlar kontrol edildi.'));
  return {changed:true,text:labels.length<=3?labels.join('   '):labels.length+phrase(' indicator changes.',' gösterge değişikliği.'),
    details:(labels.length>3?labels.join(' · ')+'\n':'')+phrase('Undo restores the entire group.','Geri al, grubun tamamını önceki hâline getirir.')};
}

function paintAdamBands(ctx,spec,items,{firstVisible,position,priceY,right,bottom,now}){
  const period=spec.periods[0];
  const lines=bandSeries(items,{period,cadence:Number(loadedInterval)*60,now}).map(x=>x.slice(firstVisible));
  const colors=['#86c9e5','#d6dae3','#86c9e5'];
  const visible=lines.map((line,i)=>paintClosedSmaLine(ctx,line,
    {x:position,y:priceY,left:10,right,top:14,bottom,color:colors[i],dashed:i===1}));
  spec.painted=[visible.length===3&&visible.every(Boolean)];
  if(!spec.painted[0])return;
  ctx.save();ctx.beginPath();ctx.rect(10,14,right-10,bottom-14);ctx.clip();
  ctx.fillStyle='rgba(125,195,228,0.065)';
  for(let i=1;i<lines[0].length;i++){
    if(![lines[0][i-1],lines[0][i],lines[2][i-1],lines[2][i]].every(Number.isFinite))continue;
    const x=position(i-1),y=position(i);
    ctx.beginPath();ctx.moveTo(x,priceY(lines[0][i-1]));ctx.lineTo(y,priceY(lines[0][i]));
    ctx.lineTo(y,priceY(lines[2][i]));ctx.lineTo(x,priceY(lines[2][i-1]));ctx.closePath();ctx.fill();
  }
  ctx.font='600 11px system-ui';ctx.textAlign='left';ctx.fillStyle='#151719df';ctx.fillRect(12,19,124,16);
  ctx.fillStyle=colors[0];ctx.fillText('Bollinger '+period+'  ·  ±2σ',15,31);ctx.restore();
}

function guardedLayerCommit(before,expected,desiredAverage,ids,requirePaint=false,verifyPreset=false){
  const originalAverage=adamAverage;
  const read=()=>{
    const snap=layerSnapshot();
    const controls=ids.every(id=>{
      const control=activeAdamLayerControl(id);
      return Boolean(control.button)&&control.actual===snap.ids.includes(id);
    });
    return {...snap,controls:controls&&(!verifyPreset||adamPresetControlsMatch(snap.preset)),painted:!!snap.custom&&adamCustomIsVisible(snap.custom)};
  };
  return adamLayerTransaction({before,expected,read,requirePaint,
    apply:()=>{adamAverage=desiredAverage;syncAdamLayers(expected.ids,expected.preset);},
    restore:()=>{adamAverage=originalAverage;syncAdamLayers(before.ids,before.preset);}});
}
function layerCommitFailure(result){
  return {text:result==='restored'?phrase('I could not verify the change. I restored the previous layers.',
    'Değişikliği doğrulayamadım. Önceki katmanları geri yükledim.'):
    result==='changed'?phrase('The chart changed. I stopped without applying anything to the new chart.',
    'Grafik değişti. Yeni grafiğe dokunmadan durdum.'):
    phrase('I could not verify the layer state. Check the chart before retrying.',
      'Katmanların son durumunu doğrulayamadım. Tekrar denemeden grafiği kontrol et.')};
}
function adamCustomIsVisible({type,periods}){
  const {key,custom}=layerSnapshot();
  const painted=adamAverage?.painted;
  const expected=type==='BB'?1:periods.length;
  return Boolean(key&&custom?.type===type&&!spotlight&&
    String(custom.periods)===String(periods.slice().sort((a,b)=>a-b))&&
    Array.isArray(painted)&&painted.length===expected&&
    periods.length>0&&Array.from(painted).every(value=>value===true));
}
function adamPresetControlsMatch(active){
  const buttons=[...byId('chart-presets').querySelectorAll('button[data-preset]')];
  return buttons.length===Object.keys(chartPresets).length&&
    Object.keys(chartPresets).every(id=>{
      const matches=buttons.filter(button=>button.dataset.preset===id);
      return matches.length===1&&readLayerState(matches[0])===(active===id);
    });
}
function runAdamIndicatorPreset(id,original){
  const before=layerSnapshot(),scope=adamLayerScope();
  const button=byId('chart-presets').querySelector('button[data-preset="'+id+'"]');
  const ready=()=>Boolean(layerSnapshot().key&&!spotlight&&!pairWorkspace?.isOpen()&&
    String(byId('lens').value)===String(loadedInterval)&&button?.isConnected&&!button.disabled&&
    adamPresetControlsMatch(activePreset));
  if(!ready()){
    replyAdam(phrase('Open a single ready market chart to apply a preset.','Seti uygulamak için hazır bir tekli piyasa grafiği aç.'));return;
  }
  const name=button.textContent.trim();
  const ids=chartPresets[id].slice().sort();
  if(before.preset===id&&JSON.stringify(before.ids)===JSON.stringify(ids)){
    replyAdam(name+phrase(' preset is already active.',' seti zaten açık.'));return;
  }
  const added=ids.filter(layer=>!before.ids.includes(layer));
  const removed=before.ids.filter(layer=>!ids.includes(layer));
  const labels=list=>list.map(layer=>phrase(...layerNames[layer])).join(' · ')||phrase('none','yok');
  const details=phrase('Enable: ','Açılacak: ')+labels(added)+'\n'+phrase('Hide: ','Kapanacak: ')+labels(removed)+
    (before.custom?'\n'+phrase('The existing custom indicator is kept.','Mevcut özel gösterge korunur.'):'');
  replyAdam(name+phrase(' preset is ready to apply.',' seti onayını bekliyor.')+' · '+currentSymbol()[0]+' · '+loadedInterval+
    phrase(' min',' dk'),details);
  const owner=chartQuestion;
  chartReadingDock.showResearchAction(()=>{
    if(chartQuestion!==owner||!chartReadingDock.isOpen())return;
    if(!ready()||adamLayerScope()!==scope||JSON.stringify(layerSnapshot())!==JSON.stringify(before)){
      replyAdam(phrase('The chart or layers changed. Nothing applied.','Grafik veya göstergeler değişti. Set uygulanmadı.'));return;
    }
    const expected={...before,preset:id,ids};
    const painted=Boolean(before.custom&&adamCustomIsVisible(before.custom));
    const outcome=guardedLayerCommit(before,expected,adamAverage,Object.keys(layerNames),painted,true);
    if(outcome!=='applied'){replyAdam(layerCommitFailure(outcome).text);return;}
    trackIndicatorEdit(before);
    replyAdam(name+phrase(' preset applied.',' seti uygulandı.'),details);
    suggestLayerUndo();
  },original,phrase('Apply preset','Seti uygula'));
}
function runAdamCustomPeriods(requested,original){
  const before=layerSnapshot(),scope=adamLayerScope();
  const ready=()=>Boolean(layerSnapshot().key&&!spotlight&&!pairWorkspace?.isOpen()&&
    String(byId('lens').value)===String(loadedInterval)&&adamPresetControlsMatch(activePreset));
  if(!ready()){
    replyAdam(phrase('Open a single ready market chart to change periods.','Dönemi değiştirmek için hazır bir tekli piyasa grafiği aç.'));return;
  }
  if(!before.custom){
    replyAdam(phrase('This chart has no custom EMA, SMA or Bollinger indicator.','Bu grafikte dönemini değiştirebileceğim özel EMA, SMA veya Bollinger yok.'));return;
  }
  const {type,periods:old}=before.custom;
  if(!requested.every(n=>Number.isInteger(n)&&n>=2&&n<=200)||new Set(requested).size!==requested.length){
    replyAdam(phrase('Use different whole periods from 2 to 200.','2 ile 200 arasında farklı tam sayı dönemler seç.'));return;
  }
  if(type==='BB'&&requested.length!==1){
    replyAdam(phrase('Bollinger uses one period.','Bollinger için tek dönem seç.'));return;
  }
  const periods=requested.slice().sort((a,b)=>a-b);
  if(String(periods)===String(old)){
    replyAdam(phrase('The periods are already set: ','Dönem zaten ayarlı: ')+type+' '+old.join(' / '));return;
  }
  const label=type==='BB'?'Bollinger':type;
  const detail=label+' '+old.join(' / ')+' → '+periods.join(' / ');
  replyAdam(phrase('Period change is ready to apply.','Dönem değişikliği onayını bekliyor.')+' · '+currentSymbol()[0]+' · '+loadedInterval+
    phrase(' min',' dk'),detail);
  const owner=chartQuestion;
  chartReadingDock.showResearchAction(()=>{
    if(chartQuestion!==owner||!chartReadingDock.isOpen())return;
    if(!ready()||adamLayerScope()!==scope||JSON.stringify(layerSnapshot())!==JSON.stringify(before)){
      replyAdam(phrase('The chart or indicator changed. Nothing applied.','Grafik veya gösterge değişti. Yeni dönem uygulanmadı.'));return;
    }
    const expected={...before,custom:{type,periods}};
    const spec={key:before.key,type,periods,painted:[]};
    const outcome=guardedLayerCommit(before,expected,spec,Object.keys(layerNames),true,true);
    if(outcome!=='applied'){replyAdam(layerCommitFailure(outcome).text);return;}
    trackIndicatorEdit(before);
    replyAdam(label+phrase(' periods updated.',' dönemi güncellendi.'),detail);
    suggestLayerUndo();
  },original,phrase('Apply period change','Dönemi uygula'));
}
function runAdamIndicatorFavorite(action){
  const unavailable=phrase('Indicator favorites are unavailable.','Gösterge favorileri kullanılamıyor.');
  if(!indicatorToolbar)return unavailable;
  if(action.kind==='list'){
    const labels=indicatorToolbar.listFavorites().filter(id=>Object.hasOwn(layerNames,id)).map(id=>phrase(...layerNames[id]));
    return labels.length?phrase('Favorite indicators: ','Favori göstergeler: ')+labels.join(' · '):
      phrase('No favorite indicators yet.','Henüz favori gösterge yok.');
  }
  const result=indicatorToolbar.editFavorite(action.id,action.enabled);
  if(!result)return unavailable;
  const label=phrase(...layerNames[action.id]);
  if(!result.changed)return label+(action.enabled?phrase(' is already a favorite.',' zaten favorilerde.'):
    phrase(' is not a favorite.',' favorilerde değil.'));
  return label+(action.enabled?phrase(' added to favorites.',' favorilere eklendi.'):
    phrase(' removed from favorites.',' favorilerden çıkarıldı.'))+(result.saved?'':phrase(
      ' This change is only available in this tab.',' Değişiklik yalnız bu sekmede geçerli.'));
}
function changeIndicators(action){
  const before=layerSnapshot(),kind=action.kind;
  const unchanged=phrase('No change on this chart.','Bu grafikte değişiklik yapılmadı.');
  if(!before.key||spotlight||String(byId('lens').value)!==String(loadedInterval))return {text:unchanged};
  if(kind==='mix')return applyIndicatorMix(action,before);
  if(kind==='custom'){
    const {type,periods}=action;
    if(type==='BB')return applyIndicatorMix({layers:[],spec:{type,periods,enabled:true}},before);
    if(!['EMA','SMA'].includes(type)||!Array.isArray(periods)||![1,2].includes(periods.length)||
       !periods.every(n=>Number.isInteger(n)&&n>=2&&n<=200)||new Set(periods).size!==periods.length){
      return {text:phrase('Use one or two different periods from 2 to 200.','2 ile 200 arasında bir veya iki farklı dönem seç.')};
    }
    const spec={key:before.key,type,periods:periods.slice().sort((a,b)=>a-b),painted:[]};
    if(adamCustomIsVisible(spec))return {satisfied:true,text:phrase('That indicator is already visible.','Bu gösterge zaten açık.')};
    const expected={...before,custom:{type,periods:spec.periods}};
    const outcome=guardedLayerCommit(before,expected,spec,[],true);
    if(outcome!=='applied')return layerCommitFailure(outcome);
    trackIndicatorEdit(before);
    return {changed:true,text:type+' '+spec.periods.join(' / ')+phrase(' added to the chart.',' grafiğe eklendi.')+
      (spec.periods.length===2?phrase(' Triangles mark crosses.',' Üçgenler kesişimleri gösteriyor.'):''),
      details:phrase('Only closed candles. The custom layer lasts for this session.','Sadece kapanmış mumlar. Özel katman bu oturumda geçerlidir.')};
  }
  if(kind==='undo'||kind==='redo'){
    const target=layerHistory.peek(kind,before);
    if(!target)return {text:phrase('No matching indicator change here.','Bu grafikte uygun bir gösterge değişikliği yok.')};
    const ids=[...new Set([...before.ids,...target.ids])];
    const restoredCustom=target.custom?{...target.custom,key:before.key,painted:[]}:null;
    const outcome=guardedLayerCommit(before,target,restoredCustom,ids,Boolean(target.custom));
    if(outcome!=='applied')return layerCommitFailure(outcome);
    layerHistory.move(kind,before);
    layerMostRecent=true;
    chartReadingDock?.recordVerified?.(phrase('Layer restoration verified.','Katmanların geri yüklenmesi doğrulandı.'));
    return {text:kind==='undo'?phrase('Indicator change undone.','Gösterge değişikliğini geri aldım.'):
      phrase('Indicator change redone.','Gösterge değişikliğini yeniden uyguladım.'),changed:true};
  }
  const named=kind==='toggle'||kind==='group';
  const enable=kind==='all'||named&&action.enabled;
  const ids=kind==='toggle'?[action.id]:kind==='group'&&Array.isArray(action.ids)?[...new Set(action.ids)]:
    named?[]:Object.keys(layerNames).filter(id=>id!=='levels');
  const isReady=id=>{
    if(!Object.hasOwn(layerNames,id))return false;
    const c=activeAdamLayerControl(id);
    return c.ready===true&&c.actual===c.before&&c.before===before.ids.includes(id);
  };
  if(named&&(!ids.length||typeof enable!=='boolean'||!ids.every(isReady))){
    return {text:phrase('Requested layers are unavailable. Nothing changed.','İstenen katmanları doğrulayamadım. Grafiği değiştirmedim.')};
  }
  const changed=ids.filter(id=>isReady(id)&&before.ids.includes(id)!==enable);
  const removeCustom=kind==='none'&&!!before.custom;
  if(!changed.length&&!removeCustom){
    if(!named)return {text:unchanged};
    const labels=ids.map(id=>phrase(...layerNames[id])).join(' · ');
    return {satisfied:true,text:labels+(enable?phrase(' already on.',' zaten açık.'):phrase(' already off.',' zaten kapalı.'))};
  }
  const next=new Set(before.ids);
  for(const id of changed)if(enable)next.add(id);else next.delete(id);
  const expected={key:before.key,ids:[...next].sort(),preset:'',custom:removeCustom?null:before.custom};
  const outcome=guardedLayerCommit(before,expected,removeCustom?null:adamAverage,named?ids:changed);
  if(outcome!=='applied')return layerCommitFailure(outcome);
  trackIndicatorEdit(before);
  chartReadingDock?.recordVerified?.(phrase('Layer state verified.','Grafikteki katmanlar kontrol edildi.'));
  const applied=changed;
  if(enable&&applied.length&&kind!=='all')lastAdamEdit={snapshot:JSON.stringify(layerSnapshot()),
    action:{kind:'group',ids:applied.slice(),enabled:true}};
  const names=applied.map(id=>phrase(...layerNames[id]));
  if(removeCustom)names.push(before.custom.type+' '+before.custom.periods.join(' / '));
  return {text:kind==='toggle'?names[0]+(enable?phrase(' enabled.',' açıldı.'):phrase(' hidden.',' kapatıldı.')):
    names.length+(enable?phrase(' indicators enabled.',' gösterge açıldı.'):phrase(' indicators hidden.',' gösterge kapatıldı.')),
    details:kind==='toggle'?'':names.join(' · ')+'\n'+phrase('Trade levels are unchanged. Only available data is shown.',
      'İşlem seviyeleri korundu. Yalnızca verisi olan göstergeler görünür.'),changed:true};
}
function suggestLayerUndo(kind='undo'){
  const expected=layerSnapshot(),owner=chartQuestion;
  chartReadingDock.offerAction(()=>{
    if(chartQuestion!==owner||JSON.stringify(layerSnapshot())!==JSON.stringify(expected)){
      replyAdam(phrase('Chart or layers changed. Nothing applied.','Grafik veya katmanlar değişti. İşlem yapmadım.'));return;
    }
    applyAdamRequest({kind});
  },kind==='undo'?phrase('Undo','Geri al'):phrase('Redo','Yeniden yap'));
}
function adamAverageKey(){
  return view==='bars'&&state==='ready'&&replayEnd===null&&source!=='CSV'?
    JSON.stringify([currentSymbol()[0],loadedInterval,source,chartBroker]):null;
}
function drawAdamAverage(ctx,{data,firstVisible,ending,position,priceY,right,bottom}){
  if(!adamAverage||adamAverage.key!==adamAverageKey()||spotlight)return;
  const spec=adamAverage,items=data.slice(0,ending),now=Date.now()/1000;
  if(spec.type==='BB')return paintAdamBands(ctx,spec,items,{firstVisible,position,priceY,right,bottom,now});
  const lines=spec.periods.map(period=>averageSeries(items,{period,type:spec.type,cadence:Number(loadedInterval)*60,now}).slice(firstVisible));
  const palette=['#69d7ef','#f1bc69'];
  spec.painted=lines.map((line,i)=>paintClosedSmaLine(ctx,line,
    {x:position,y:priceY,left:10,right,top:14,bottom,color:palette[i],dashed:i===1}));
  ctx.save();ctx.beginPath();ctx.rect(10,14,right-10,bottom-14);ctx.clip();
  if(lines.length===2){
    for(const [i,side] of crosses(...lines)){
      const x=position(i),y=priceY(lines[0][i]);
      ctx.fillStyle=side===1?palette[0]:palette[1];
      ctx.beginPath();ctx.moveTo(x,y-5*side);ctx.lineTo(x+4,y+3*side);ctx.lineTo(x-4,y+3*side);ctx.closePath();ctx.fill();
    }
  }
  ctx.font='600 11px system-ui';ctx.textAlign='left';let x=15;
  spec.periods.forEach((n,i)=>{
    const name=spec.type+' '+n+(spec.painted[i]?'':' …');
    const width=ctx.measureText(name).width;
    ctx.fillStyle='#151719df';ctx.fillRect(x-3,19,width+7,16);
    ctx.fillStyle=palette[i];ctx.fillText(name,x,31);x+=width+14;
  });
  ctx.restore();
}
function replyAdam(text,details='',historyReading=null,fullReading=null){
  chartQuestion={workspaceReply:text,workspaceDetails:details,...(historyReading?{historyReading}:{}),...(fullReading?{fullReading}:{})};
  renderChartAnswer();
}
function syncAdamLayers(ids,preset){
  enabled.clear();for(const id of ids)enabled.add(id);
  activePreset=preset;spotlight='';
  for(const btn of byId('layers').querySelectorAll('button[data-layer]'))
    btn.setAttribute('aria-pressed',String(enabled.has(btn.dataset.layer)));
  resetTrace();renderLab(analysis);draw();indicatorToolbar?.refresh();
}
function applyAdamRequest(action,actionReceipt=''){
  const {kind}=action;
  if(kind==='clear'){
    const scene=guided.get(),mode=scene?.owner?.studyOverlay;
    const matches=!action.target||mode===action.target||mode==='both'&&action.target!=='ob'||
      action.target==='ob'&&scene?.examples?.some(e=>e.type==='ob');
    const study=Boolean(chartQuestion?.study&&!action.target);
    if(action.target==='ob'&&(!matches||!scene)&&enabled.has('ob')){
      const result=changeIndicators({kind:'toggle',id:'ob',enabled:false});
      replyAdam(result.text);if(result.changed)suggestLayerUndo();return;
    }
    if(!matches||(!study&&(!scene||scene.identity!==guidedIdentity()))){
      replyAdam(phrase('No matching ADAM drawing here.','Burada ADAM’a ait eşleşen çizim yok.'));return;
    }
    if(action.target==='ob'&&scene?.examples?.some(e=>e.type!=='ob')){
      scene.examples=scene.examples.filter(e=>e.type!=='ob');
    }else resetGuided();
    replyAdam(phrase('ADAM drawings removed. Manual drawings kept.','ADAM çizimi kaldırıldı. Kendi çizimlerin korundu.'));
    draw();return;
  }
  if(kind==='fiveHelp'){
    replyAdam(phrase('ADAM 5.0 · Try one of these requests','Şunları yazabilirsin')+'\n'+
      phrase('Technical snapshot\nDraw Bollinger 20\nFVG add then Fibonacci hide\nList active indicators',
        'FX çiz · FX ara kanal çiz · FX geri test · FX mesafe · FX nasıl hesaplandı? · FX sil\nTeknik özet ver\nBollinger 20 çiz\nFVG aç, Fibonacci kapat\nHangi göstergeler açık?'),
      phrase('Add an EMA or SMA and ask to backtest it. No orders are sent.',
        '“EMA 9 ve 21 kur, FVG aç ve bunu test et” ile ortalama kesişimlerini sına.\n“3 kırmızı mumdan sonra ne sıklıkla yeşil kapanır?” ile geçmişi sorgula.\n“Geri al” son gösterge grubunu geri yükler.'));
    return;
  }
  if(kind==='testInput'){
    replyAdam(phrase('Use distinct periods from 2 to 200 and costs of 0–500 bps per side.',
      '2–200 arasında farklı dönemler ve yön başına 0–500 baz puan masraf kullan.'));return;
  }
  if(kind==='chooseGroup'){
    replyAdam(phrase('Which indicators should I add together? Try “FVG and Fibonacci add”.',
      'Hangi göstergeleri birlikte kurayım? Örneğin “FVG ve Fibonacci kur” yaz.'));return;
  }
  if(kind==='chooseCustom'){
    replyAdam(phrase('I can create a moving average or a crossover. Try “EMA 9 / 21”.',
      'Tek çizgi veya kesişim oluşturabilirim. Örneğin “EMA 9 ve 21 kesişimi çiz” yaz.'),
      phrase('SMA or EMA, 2–200 periods. No script execution.','SMA veya EMA · 2–200 dönem. Serbest kod çalıştırılmaz.'));
    if(indicatorToolbar?.openBuilder)chartReadingDock.offerAction(()=>indicatorToolbar.openBuilder(byId('question-input')),phrase('Create indicator','Gösterge oluştur'));
    return;
  }
  const key=adamAverageKey();
  if(!key||!bars.length||String(byId('lens').value)!==String(loadedInterval)){
    replyAdam(phrase('Open a ready market chart first.','Önce verisi hazır bir piyasa grafiği aç.'));return;
  }
  if(kind==='testAverage'){
    const settings=action.type?action:layerSnapshot().custom;
    if(settings?.type==='BB'){
      replyAdam(phrase('Backtests currently support SMA and EMA only.','Geçmiş test için SMA veya EMA seç. Bollinger yalnızca görsel bir katman.'));return;
    }
    if(!settings){
      replyAdam(phrase('Which indicator? Try “EMA 9 21 backtest”.',
        'Hangi göstergeyi sınayalım? Örneğin “EMA 9 ve 21 backtest yap” yaz.'));return;
    }
    if(!adamStudyScope()){
      replyAdam(phrase('A supported candle chart is required.','Bu test için desteklenen bir mum grafiği aç.'));return;
    }
    const scope=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
    const result=testAverage(bars,{type:settings.type,periods:settings.periods,bps:action.bps,
      cadence:Number(loadedInterval)*60,now:Date.now()/1000});
    const report=averageReport(result,{scope,phrase,priceText,timeLabel});
    chartQuestion={actionReceipt,workspaceReply:report.text,workspaceDetails:report.details,averageScope:key};
    renderChartAnswer();return;
  }
  if(kind==='ob'){askStructure('ob');return;}
  if(kind==='clearCustom'){
    const active=adamAverage?.key===key&&(!action.type||action.type===adamAverage.type),before=layerSnapshot();
    if(active){adamAverage=null;draw();trackIndicatorEdit(before);}
    replyAdam(active?phrase('Custom indicator removed.','Özel gösterge kaldırıldı.'):phrase('No custom indicator here.','Bu grafikte özel gösterge yok.'));if(active)suggestLayerUndo();return;
  }
  if(spotlight){replyAdam(phrase('Close the focused layer first.','Önce tek katman görünümünü kapat.'));return;}
  if(kind==='mix'||kind==='custom'&&action.type==='BB'){
    const result=changeIndicators(action);
    chartQuestion={actionReceipt,workspaceReply:result.text,workspaceDetails:result.details,rangeVerified:!!result.changed,
      batchSignature:result.changed?JSON.stringify(layerSnapshot()):null};
    renderChartAnswer();
    if(result.changed)suggestLayerUndo();
    return;
  }
  if(['all','none','toggle','group','undo','redo'].includes(kind)){
    const result=changeIndicators(action);
    replyAdam([actionReceipt,result.text].filter(Boolean).join('\n'),result.details);
    if(result.changed)suggestLayerUndo(kind==='undo'?'redo':'undo');
    return;
  }
  if(kind==='custom'){
    const result=changeIndicators(action);
    replyAdam([actionReceipt,result.text].filter(Boolean).join('\n'),result.changed?result.details+'\n'+phrase('Ask “backtest this indicator” for a historical test.',
      'Geçmiş test için “bunu test et” yaz.'):result.details);
    if(result.changed)suggestLayerUndo();
  }
}

async function suggestAdamTool(input){
  const scope=guidedIdentity(),owner=chartQuestion={matchingLocal:true};
  chartReadingDock.response('matching',phrase('Matching a tool on this device…','Cihazda uygun aracı seçiyorum…'));
  const id=await chartReadingDock.local.match(input);
  if(chartQuestion!==owner)return;
  const available=id&&scope===guidedIdentity()&&chartReadingDock.isOpen();
  chartQuestion={workspaceReply:available?phrase('Suggested tool · ','Önerilen araç · ')+phrase(...adamTools[id]):
    phrase('Tell me what you want to see on the current chart. For example: “Draw the channel lines” or “Show the latest FVG”.',
      'Bu grafikte neyi görmek istediğini yaz. Örneğin “kanalın çizgilerini çiz” veya “son FVG’yi göster”.')};
  renderChartAnswer();
  if(available)chartReadingDock.offerAction(()=>{
    if(scope!==guidedIdentity()){chartQuestion={scopeNotice:true};renderChartAnswer();return;}
    if(adamQueries.has(id))chartReadingDock.ask(phrase(...adamTools[id]));
    else{chartQuestion={workspaceReply:runAdamWorkspace({id})};renderChartAnswer();}
  },phrase('Use tool','Aracı kullan'));
}

const adamStatReports=createAdamLocalStatReports({
  getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value),
});
const readSpiderChannel=createChannelChartReader();
let spiderChannelPanel;
function currentChannelReadiness(){
  return view==='bars'&&state==='ready'&&autoFollow&&!chartOffset&&replayEnd===null&&
    !feedWarning&&!tracked&&!spotlight&&navigator.onLine!==false&&liveCandidateContext().kind==='ready';
}
function adamChannelWidthSample(){
  const interval=String(loadedInterval),now=Date.now()/1000,step=Number(interval)*60;
  if(!currentChannelReadiness()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||
    String(byId('lens')?.value)!==interval||![300,3600,14400].includes(step))return null;
  const owner=objectTreeCurrentKey(chartTabOwner());
  if(!owner)return null;
  const closed=bars.slice(-720).filter(row=>Array.isArray(row)&&Number.isSafeInteger(row[0])&&row[0]+step<=now)
    .map(row=>row.slice(0,5));
  return {closed,now,interval,signature:JSON.stringify([owner,source,chartBroker,closed])};
}
// FX is a study of the window on screen. Replay and a paused chart must
// never expose later candles, or use entry/alert readiness as a drawing gate.
function adamFxSample(){
  const interval=String(loadedInterval),now=Date.now()/1000;
  if(view!=='bars'||state!=='ready'||!source||pairWorkspace?.isOpen()||
    byId('pair-compare')?.open||String(byId('lens')?.value)!==interval)return null;
  const owner=objectTreeCurrentKey(chartTabOwner()),end=(replayEnd??bars.length)-chartOffset;
  if(!owner||end<=0)return null;
  const closed=bars.slice(Math.max(0,end-720),end).map(b=>Array.isArray(b)?b.slice(0,5):null);
  return {closed,now,interval,signature:JSON.stringify([owner,source,chartBroker,interval,end,closed])};
}
function adamFxScope(){
  // Never transfer a price calculation to another instrument, feed, or replay.
  return JSON.stringify([currentSymbol()[0],source,chartBroker,view,replayEnd===null]);
}
let lastFxStudy=null;
function refreshAdamFx(active){
  const channel=active?.watch?.channel;
  if(!channel?.request?.fx||active.running||active.reversing)return;
  if(channel.fxScope!==adamFxScope())return;
  const current=readAdamActiveWatch(channel.request);
  if(!current){active.visible=false;return;}
  active.ownerKey=chartTabOwner();
  if(current.key===channel.key){active.identity=guidedIdentity();return;}
  // Recompute using the new period/visible cutoff, never stretch the previous prices.
  active.identity=guidedIdentity();
  active.watch.channel={...current,request:channel.request};
  active.count=current.levels.length;
  active.playhead=620+670*active.count;
  active.frame={...active.frame,done:true,amountAt:()=>1};
  const q=active.owner?.watchLevel;
  if(q&&active.owner===chartQuestion&&q.proof?.key===channel.key){
    q.proof=current;
    queueMicrotask(()=>{
      if(active===guided.get()&&chartQuestion===active.owner&&q.proof===current&&active.visible)renderChartAnswer();
    });
  }
}
function readAdamActiveWatch(request){
  if(request.kind==='slopedChannel'){
    const sample=request.fx?adamFxSample():adamChannelWidthSample();
    if(!sample||(!request.fx&&marketDrawings.get().mode))return null;
    // Chart moves and pointer events invalidate pixels, not unchanged OHLC.
    const cacheKey=request.fx?adamFxScope()+'|'+(request.fxPart??'both')+'|'+sample.signature+'|'+Math.floor(sample.now/(Number(sample.interval)*60)):null;
    if(request.fx&&lastFxStudy?.key===cacheKey)return lastFxStudy.proof;
    const calculation=(request.fx?readFxChannelDrawing:request.history?readPreviousSlopedChannelDrawing:readSlopedChannelDrawing)(sample.closed,sample.interval,sample.now,{zones:!!request.fx});
    const proof=request.fx?fxSelection(calculation,request.fxPart):calculation;
    if(!proof||request.direction&&request.direction!==proof.direction)return null;
    if(request.history){
      const last=sample.closed.at(-1)?.[0],end=proof.levels[0]?.end;
      const earliest=chartFrame?.times?.[0];
      if(!Number.isSafeInteger(earliest)||end<=earliest||end>last)return null;
    }
    const verified={...proof,...(request.fx?{fxScope:adamFxScope()}:{}),key:JSON.stringify([sample.signature,proof])};
    if(request.fx)lastFxStudy={key:cacheKey,proof:verified};
    return verified;
  }
  if(request.kind==='historyRange'){
    if(!adamStudyScope()||feedWarning)return null;
    return historicEvidence(revealed(),loadedInterval,request);
  }
  if(!currentChannelReadiness())return null;
  const data=readSpiderChannel({bars,interval:loadedInterval,symbol:currentSymbol()[0],source,ready:true,now:Date.now()/1000});
  if(!data)return null;
  const channel=channelWatchView(data.snapshot,{cutoff:data.cutoff});
  const levels=channel.lines.filter(line=>!line.historical&&request.roles.includes(line.role));
  return {identity:data.identity,cutoff:data.cutoff,levels,key:JSON.stringify([data.identity,data.cutoff,levels]),state:channel.state};
}
function adamFxText(data,mode){
  return fxReport(data,mode,{symbol:currentSymbol()[0],source,t:phrase,price:priceText,time:timeLabel});
}
function answerAdamFx(mode,prior=null){
  if(prior&&(prior.fxScope!==adamFxScope()||String(prior.interval)!==String(loadedInterval)||
      prior.offset!==chartOffset||prior.replay!==replayEnd)){
    replyAdam(phrase('The FX chart or its end changed. Ask “Check FX” on the current chart.',
      'FX grafiği veya seçili aralık değişti. Açık grafiği incelemek için “FX kontrol” yaz.'));return;
  }
  // On an explicit recheck, rerun the measurement from the closed sample.
  if(prior)lastFxStudy=null;
  const part=prior?.part;
  const data=readAdamActiveWatch({kind:'slopedChannel',fx:true,fxPart:part});
  if(!data&&part){
    replyAdam(phrase('I cannot verify that FX channel in this window.','Bu aralıkta seçili FX kanalını doğrulayamadım.'));return;
  }
  const message=adamFxText(data,mode);
  const status=prior&&data?(data.cutoff>prior.cutoff?phrase('New close','Yeni kapanış'):
    data.cutoff<prior.cutoff?phrase('Earlier close','Daha eski kapanış'):
    data.key===prior.key?phrase('Same candles and levels','Mumlar ve seviyeler aynı'):
    phrase('Same close, recalculated','Aynı kapanışı yeniden hesapladım')):'';
  replyAdam((status?phrase('FX rechecked · ','FX yeniden kontrol edildi · ')+status+'\n':'')+message.text,message.details);
  if(data&&chartQuestion)chartQuestion.fxReceipt={fxScope:data.fxScope,interval:data.interval,offset:chartOffset,
    replay:replayEnd,cutoff:data.cutoff,key:data.key,part};
}
function openAdamActiveWatch(q){
  if(chartQuestion?.watchLevel!==q||!chartReadingDock?.isOpen())return;
  const current=readAdamActiveWatch(q.request);
  if(!current?.levels.length||current.key!==q.proof?.key){q.changed=true;renderChartAnswer();return;}
  q.started=true;
  startGuided({watch:{channel:{...current,request:q.request}},label:q.request.fx?
    phrase('FX · Mapping price zones','FX · Fiyat bölgeleri çiziliyor'):phrase('Verified channel boundaries','Teyitli kanal sınırları'),
    beforeStart:q.request.kind==='slopedChannel'?()=>readAdamActiveWatch(q.request)?.key===current.key:undefined,
    verify:()=>guided.get()?.watch?.channel?.key===current.key&&readAdamActiveWatch(q.request)?.key===current.key});
}
function showSpiderChannel(context,closedBars,{left,right,top,bottom,position,step,priceY}){
  const ready=currentChannelReadiness();
  const channel=readSpiderChannel({bars,interval:loadedInterval,symbol:currentSymbol()[0],source,ready,now:Date.now()/1000});
  if(!ready){spiderChannelPanel?.update(null);return null;}
  spiderChannelPanel??=mountChannelWatch(byId('chart-context'),{onReveal:()=>draw()});
  if(!channel){
    const identity=JSON.stringify([currentSymbol()[0],source,Number(loadedInterval)*60]);
    spiderChannelPanel.update({state:'no-band'},{identity,phrase,locale:language});
    return null;
  }
  const {identity,snapshot,cutoff}=channel;
  const reading=spiderChannelPanel.update(snapshot,{identity,cutoff,phrase,formatPrice:priceText,formatTime:timeLabel,locale:language});
  const interval=Number(loadedInterval)*60;
  const first=closedBars[0]?.[0],last=closedBars.at(-1)?.[0];
  const indexes=new Map(closedBars.map(([open],i)=>[open,i]));
  // Band endpoints are candle boundaries; detailed tests align with candle centers.
  const boundary=at=>at<first?left:at===last+interval?position(closedBars.length-1)+step/2:
    indexes.has(at)?position(indexes.get(at))-step/2:NaN;
  paintChannelWatch(context,reading,{left,right,top,bottom,x:boundary,y:priceY,
    attemptX:at=>indexes.has(at-interval)?position(indexes.get(at-interval)):NaN});
  return snapshot.active;
}
let closedSmaLegend=null;
const closedSmaLayers=[
  {id:'sma20',period:20,color:'#a9c8f4',dashed:false},
  {id:'sma50',period:50,color:'#ffd28f',dashed:true},
];
function renderClosedSmaLegend(entries) {
  if(!closedSmaLegend&&!entries.length)return;
  if(!closedSmaLegend){
    closedSmaLegend=document.createElement('p');closedSmaLegend.className='chart-sma-legend';
    closedSmaLegend.setAttribute('role','status');byId('chart-context').after(closedSmaLegend);
  }
  closedSmaLegend.hidden=!entries.length;
  const text=entries.map(({layer,painted})=>'SMA'+layer.period+' · '+(painted?
    (layer.dashed?phrase('dashed','kesikli'):phrase('solid','düz')):
    phrase('insufficient consecutive values','yeterli ardışık değer yok'))).join(' | ');
  const label=text?text+' · '+phrase('Regular closed-candle prices','Normal mum kapanış fiyatları'):'';
  if(closedSmaLegend.textContent!==label)closedSmaLegend.textContent=label;
}
function drawClosedSmaLayers(context,{data,firstVisible,ending,position,priceY,right,bottom,showLayer}){
  const enabledLayers=closedSmaLayers.filter(layer=>showLayer(layer.id));
  if(!enabledLayers.length){renderClosedSmaLegend([]);return;}
  const from=Math.max(0,firstVisible-49),prefix=data.slice(from,ending);
  renderClosedSmaLegend(enabledLayers.map(layer=>{
    const values=closedSmaSeries(prefix,{period:layer.period,cadence:Number(loadedInterval)*60,now:Date.now()/1000})
      .slice(firstVisible-from);
    const painted=paintClosedSmaLine(context,values,{x:position,y:priceY,left:10,right,top:14,bottom,color:layer.color,dashed:layer.dashed});
    return {layer,painted};
  }));
}
function draw() {
  scenarioPaintReceipt=null;
  const { context, width, height } = surface(chart);
  tracePoints = [];
  let screenshotClip = null, marketClip=null, guidedPaint=null, comparisonPaint=null;
  clearGuided.hidden=true;
  chartFrame=null;objectTreeAdamRun=null;objectTreeAdamPeer=null;
  marketDrawings.setScope(replayEnd===null&&bars.length?
    marketDrawingScope({kind:view,status:state,source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker}):'');
  drawingTools?.refresh();
  context.font = '11px ui-monospace, monospace';
  if (view !== 'bars' || !bars.length){
    renderClosedSmaLegend([]);
    showOHLC(null);spiderChannelPanel?.update(null);updateScenarioTriggerStrip?.(null);updateScenarioTriggerMarker(null);currentScenarioWeave=null;scenarioSpider.stop();
  }
  if (view === 'image' && capture.naturalWidth) {
    const bounds = imageBounds(width, height);
    const [left, top, imageWidth, imageHeight] = bounds;
    syncCaptureBounds(bounds);
    if (keyboardImagePoint && document.activeElement === chart) {
      const [x, y] = [left + keyboardImagePoint[0] * imageWidth, top + keyboardImagePoint[1] * imageHeight];
      context.save();
      context.strokeStyle = '#231b27';
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(x - 13, y);
      context.lineTo(x + 13, y);
      context.moveTo(x, y - 13);
      context.lineTo(x, y + 13);
      context.stroke();
      context.strokeStyle = '#ffdfaa';
      context.lineWidth = 2;
      context.stroke();
      context.restore();
    }
    const choosingArea = byId('focus').getAttribute('aria-pressed') === 'true';
    const area = focusCorner && focusCursor ? corners(focusCorner, focusCursor) :
      (imageDisplayMode !== 'original' || choosingArea) ? focusArea : null;
    if (area) {
      context.save();
      context.translate(left, top);
      const [start, upper, wide, tall] = [area[0] * imageWidth, area[1] * imageHeight, area[2] * imageWidth, area[3] * imageHeight];
      context.fillStyle = '#080611a8';
      context.fillRect(0, 0, imageWidth, upper);
      context.fillRect(0, upper + tall, imageWidth, imageHeight - upper - tall);
      context.fillRect(0, upper, start, tall);
      context.fillRect(start + wide, upper, imageWidth - start - wide, tall);
      context.strokeStyle = '#ffce92';
      context.setLineDash([6, 4]);
      context.strokeRect(start, upper, wide, tall);
      context.restore();
    }
    if (imageDisplayMode === 'detected' && evidenceVisible && imageEvidence.length) {
      const count = imageEvidence.length;
      context.save();
      for (let index = 0; index < count; index++) {
        const [horizontal, vertical] = imageEvidence[index];
        const center = left + horizontal * imageWidth;
        const candle = imageCandles[index];
        if (!candle) {
          context.fillStyle = '#ffddab';
          context.fillRect(center - 1, top + vertical * imageHeight - 1, 2, 2);
          continue;
        }
        const bodyTop = top + candle.bodyTop * imageHeight;
        const bodyBottom = top + candle.bodyBottom * imageHeight;
        const bodyWidth = Math.max(2, (candle.right - candle.left) * imageWidth);
        context.strokeStyle = candle.up === null ? '#d5c8ff' : candle.up ? '#90f6dd' : '#ffadc1';
        context.fillStyle = candle.up === null ? '#b7a2e966' : candle.up ? '#73ead866' : '#f69eb066';
        context.beginPath();
        context.moveTo(center, top + candle.upper * imageHeight);
        context.lineTo(center, bodyTop);
        context.moveTo(center, bodyBottom);
        context.lineTo(center, top + candle.lower * imageHeight);
        context.stroke();
        context.fillRect(center - bodyWidth / 2, bodyTop, bodyWidth, Math.max(2, bodyBottom - bodyTop));
        context.strokeRect(center - bodyWidth / 2, bodyTop, bodyWidth, Math.max(2, bodyBottom - bodyTop));
      }
      context.restore();
    }
    if (imageDisplayMode === 'estimated' && scanPhase === 'hunt') {
      const index = Math.min(imageEvidence.length - 1, Math.floor(evidenceFraction * imageEvidence.length));
      const edge = left + imageWidth * (imageEvidence[index]?.[0] ?? evidenceFraction);
      const glow = context.createLinearGradient(edge - 30, 0, edge + 2, 0);
      glow.addColorStop(0, '#beabff00');
      glow.addColorStop(.92, '#b6a0ff56');
      glow.addColorStop(1, '#f1e1ffbb');
      context.fillStyle = glow;
      context.fillRect(Math.max(left, edge - 30), top, Math.min(32, edge - left + 2), imageHeight);
    }
    if (imageDisplayMode === 'detected') {
      const scale = effectivePriceScale();
      const guides = inspectionGuides(scale, priceAnchors);
      drawScanInspection(context, [left, top, imageWidth, imageHeight], imageGaps, guides,
        guides.some(guide => guide.pending) ? undefined : scale?.side);
      if (imageLinesVisible && !choosingArea && !uploadState && !scanPending && !scanError &&
          byId('calibrate').getAttribute('aria-pressed') !== 'true' && observedImageLines.length) {
        const lines = projectObservedChartLines(observedImageLines, bounds, [width,height], {priceAt:scalePrice,format,phrase});
        if(lines.length) {
          screenshotClip=[Math.max(0,left),Math.max(0,top),Math.min(width,left+imageWidth),Math.min(height,top+imageHeight)];
          tracePoints.push(...lines);
        }
      }
    } else if (imageDisplayMode === 'estimated') {
      const plot = currentScenarioPlot();
      screenshotClip = scanClipRect(plot, bounds, width, height);
      if (screenshotClip) {
        const [leftEdge, topEdge, rightEdge] = screenshotClip;
        const scenario = imageScenarios?.[imageSide]?.slice(0,1);
        if (scenario) {
          const colors = ['#91d5ff', '#ff829f', '#81e0bc', '#81e0bc'];
          scenario.forEach((vertical, index) => {
            const y = top + vertical * imageHeight;
            if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3]) return;
            const price = scenarioImagePrice(vertical, plot);
            const label = imageLevelNames[index][language] + (price === null ? '' : ' ≈ ' + format(price));
            tracePoints.push([leftEdge, y, rightEdge, colors[index], label]);
          });
        } else imageMarks.forEach(([start, end, vertical, label]) => {
          const y = top + vertical * imageHeight;
          const x1 = Math.max(leftEdge, left + start * imageWidth);
          const x2 = Math.min(rightEdge, left + end * imageWidth);
          if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3] || x2 <= x1) return;
          tracePoints.push([x1, y, x2, '#ffd291', scaledLabel(label[language], vertical)]);
        });
        manualLines.forEach(([vertical, type]) => {
          const y = top + vertical * imageHeight;
          if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3]) return;
          const annotation = annotations[type];
          tracePoints.push([leftEdge, y, rightEdge, annotation[2], scaledLabel(annotation[language] + phrase(' · manual', ' · manuel'), vertical)]);
        });
      }
    }
    if (byId('calibrate').getAttribute('aria-pressed') === 'true' && imageDisplayMode !== 'detected') {
      drawScanInspection(context, bounds, [], inspectionGuides(null, priceAnchors), undefined);
    }
  } else if (bars.length) {
    const data = revealed();
    const ending = data.length - chartOffset;
    // Empty space beyond the latest candle is display-only. Never insert
    // synthetic candles or let the margin become a negative data offset.
    const count=Math.min(ending,chartWindow());
    const rightSlots=chartOffset||replayEnd!==null?0:Math.min(chartRightSlots,Math.floor(count*.35));
    const firstVisible = ending-count+rightSlots;
    const closedBars = data.slice(firstVisible, ending);
    // Analysis, replay, and storage continue reading only the closed data.
    const openBar = !chartOffset && replayEnd===null ? currentOpenCandle() : null;
    const tick = !chartOffset && replayEnd===null ? currentLiveQuote() : null;
    const visibleBars = openBar ? [...closedBars, openBar] : closedBars;
    const priceBars=chartType==='heikin'?heikinAshiBars(openBar?[...data.slice(0,ending),openBar]:data.slice(0,ending),loadedInterval).slice(firstVisible):visibleBars;
    const bottom = height - 28;
    const layerScope=objectTreeScope();
    const showLayer = (key) => enabled.has(key) && (!spotlight || spotlight === key) && !objectTreeLayers.has(layerScope,key);
    const pin=matchingTradePlan(frozenTradePlan,{symbol:currentSymbol()[0],interval:loadedInterval,source,view,
      replay:replayEnd!==null})?frozenTradePlan:null;
    const pinDecision=pin&&!chartOffset?displayedChartLevels(pin):null;
    const model=pinDecision?scenarioTriggerDisplay({plan:pin,decision:pinDecision,openCandle:openBar,
      adaptiveTrigger:latestAdaptiveRead?.plan===pin?latestAdaptiveRead.obs?.trigger:null,
      validUntil:displayedChartExpiry(pin,pinDecision),now:Date.now()/1000,automatic:autoPin,cost:historicalSettings().total}):null;
    if(!updateScenarioTriggerStrip)updateScenarioTriggerStrip=mountScenarioTriggerStrip(byId('chart-context'),{returnToChart:chart});
    updateScenarioTriggerStrip(model,phrase,n=>priceText(n,pin?.symbol,n),pin?frozenKey(pin):null);
    const approved=model?.levels;
    const guides=scenarioTriggerGuides(model);
    currentScenarioWeave=guides.length?{
      key:frozenKey(pin)+'|'+(model.experimental?'adaptive':'standard')+'|'+(approved?'confirmed':'pending'),
      roles:guides.map(guide=>guide.kind),trigger:model?.trigger,
      scope:adamPlotScope(currentSymbol()[0],loadedInterval,source),
      levels:approved?{entry:approved.entry,stop:approved.stop,target:approved.target}:null,
      projectedRoles:[],
    }:null;
    if(!guided.get()?.running)scenarioSpider.present(currentScenarioWeave);
    const fixed=pin&&!chartOffset?(approved?[approved.entry,approved.stop,approved.target]:[]):null;
    const savedConfirmed=tracked&&Number.isFinite(tracked.result.triggerTime)&&
      ['active','target','stop','unresolved'].includes(tracked.result.status);
    const marks = fixed ? (analysis?.marks||[]).filter(([kind])=>kind!=='levels').concat(
      guides.map(({kind,price,color})=>['levels',price,
        scenarioTriggerLabel(kind,phrase,model)+' · '+priceText(price),firstVisible,undefined,undefined,color,
        kind==='trigger',kind])) 
      : tracked ? (analysis?.marks || []).filter(([kind]) => kind !== 'levels').concat(
      tracked.entry.levels.slice(0,savedConfirmed?3:1).map((level, index) => ['levels', level, [
        savedConfirmed?phrase('Saved entry', 'Kayıtlı giriş'):phrase('Saved trigger', 'Kayıtlı tetik'),
        phrase('Saved stop', 'Kayıtlı stop'), phrase('Saved target', 'Kayıtlı hedef'),
      ][index], tracked.position,undefined,undefined,undefined,!savedConfirmed&&index===0])) : chartAnalysisMarks(analysis?.marks||[],replayEnd!==null||source==='CSV');
    const visibleMarks = chartOffset ? [] : marks.filter(([kind, , , , , end]) => (showLayer(kind)||kind==='levels'&&fixed) && (end === undefined || end >= firstVisible));
    const queryMark=chartQuestion?.studyDrawing?null:activeAdamStudyMark(data);
    if(queryMark){
      const [kind,value,label,start,low,end]=queryMark;
      const at=kind==='breaks'?end:start+2;
      if(at>=firstVisible&&at<ending){
        // Keep the chart calm: replace the matching default layer with one requested marker.
        for(let i=visibleMarks.length-1;i>=0;i--)if(visibleMarks[i][0]===kind)visibleMarks.splice(i,1);
        visibleMarks.push(kind==='fvg'
          ?[kind,value,label,start,low,Math.min(ending-1,start+12),'#9d8ee5']
          :[kind,value,label,at,undefined,Math.min(ending-1,at+8),'#7bc7d8']);
      }
    }
    const active=guided.get();
    refreshAdamFx(active);
    const relevant=active=>active&&active.identity===guidedIdentity()&&
      (active.anchor?!chartOffset&&!feedWarning&&active.anchor.proof.points.every(p=>
        p.time===undefined||closedBars.some(bar=>bar[0]===p.time&&
          p.row.every((value,k)=>bar[k]===value))):
        active.plan?!chartOffset&&sameSetup(active.plan,currentScenarioWeave):
        active.watch?.channel?readAdamActiveWatch(active.watch.channel.request)?.key===active.watch.channel.key:
        active.watch?!chartOffset&&currentScenarioWeave?.key===active.watch.key&&!approved&&
          model?.trigger===active.watch.price:
          active.examples.every(e=>data[e.start]?.[0]===e.origin&&data[e.at]?.[0]+Number(loadedInterval)*60===e.time&&e.start>=firstVisible&&e.at<ending));
    const peer=guided.getRetained();
    if(peer?.ownerKey===chartTabOwner())refreshAdamFx(peer);
    if(relevant(active))objectTreeAdamRun=active;
    if(peer?.ownerKey===chartTabOwner()&&relevant(peer))objectTreeAdamPeer=peer;
    const overlay=objectTreeAdamRun&&!hiddenAdamRuns.has(active)?active:null;
    const overlays=[objectTreeAdamPeer,overlay].filter(item=>item&&!hiddenAdamRuns.has(item));
    for(const {examples} of overlays)if(examples){
      for(let i=visibleMarks.length-1;i>=0;i--)if(examples.some(e=>e.type===visibleMarks[i][0]&&
        e.price===visibleMarks[i][1]&&e.start===visibleMarks[i][3]))visibleMarks.splice(i,1);
    }
    const historicPrices=overlays.flatMap(item=>item.watch?.channel?.request?.kind==='historyRange'||item.watch?.channel?.request?.fx?
      item.watch.channel.levels.map(level=>level.price):[]);
    const projection=studyProjection();
    const studyPrices=projection?.stopTouched?[]:studyLevels(projection?.selection);
    const band = [...(!chartOffset&&showStyleRange?styleRange??[]:[]),...historicPrices,...(projection?.reference?[]:studyPrices)];
    if(projection){
      comparisonPaint=()=>{
        projection.visible=paintScenario(context,projection,{box:marketClip,bars:closedBars,x:position,y:priceY,t:phrase,price:priceText});
        if(projection.visible&&projection.frame.phase==='done'){
          scenarioPaintReceipt={layer:adamScenarioLayer,scope:studyScope(),revision:studyRevision(),
            offset:chartOffset,reference:Boolean(projection.reference)};
          clearGuided.hidden=false;
          clearGuided.textContent=phrase('Clear ADAM overlay ×','ADAM çizimini kaldır ×');
        }
      };
    }
    const high = Math.max(tick?.price ?? -Infinity,...band, ...visibleBars.map((bar) => bar[2]), ...priceBars.map(bar=>bar[2]), ...visibleMarks.map((mark) => mark[1]));
    const low = Math.min(tick?.price ?? Infinity,...band, ...visibleBars.map((bar) => bar[3]), ...priceBars.map(bar=>bar[3]), ...visibleMarks.map((mark) => mark[4] ?? mark[1]));
    const span = high - low || Math.abs(high) * .01 || 1;
    // Fit once when explicitly plotting FX. Later manual zoom keeps its
    // scale and the canvas clips each band independently at the plot edge.
    if(overlay?.watch?.channel?.request?.fx&&overlay.running&&!overlay.reversing&&
        manualPriceRange&&historicPrices.some(p=>p<manualPriceRange.min||p>manualPriceRange.max)){
      manualPriceRange=null;
      overlay.owner.watchLevel.fit=true;
    }
    const scale=manualPriceRange??{min:low-span*.05,max:high+span*.05};
    const axisFont=chartAppearance.axisLabelSize+'px ui-monospace, monospace';
    context.font=axisFont;
    const axisWidth = Math.max(63, Math.ceil(Math.max(context.measureText(priceText(scale.min)).width,
      context.measureText(priceText(scale.max)).width)) + 14);
    const right = Math.max(96, width - axisWidth);
    context.font='11px ui-monospace, monospace';
    marketClip=[10,14,right,bottom];
    const scaledSpan=scale.max-scale.min;
    const priceY = (value) => 14 + (scale.max-value)/scaledSpan * (bottom - 14);
    updateScenarioTriggerMarker(model&&Number.isFinite(model.trigger)?{model,...updateScenarioTriggerStrip.markerState(),
      top:Math.max(23,Math.min(bottom-23,priceY(model.trigger)))}:null,phrase,n=>priceText(n,pin?.symbol,n));
    const plotRight=overlay?.plan?right-plotSpace(right,overlay.frame):right;
    const step = (plotRight - 16) / (visibleBars.length+rightSlots);
    const candleRight=plotRight-step*rightSlots;
    const position = (index) => 16 + (index + .5) * step;
    chartFrame={first:firstVisible,closedCount:closedBars.length,count:visibleBars.length,
      left:16,right:candleRight,plotRight,rightSlots,top:14,bottom,max:scale.max,min:scale.min,times:visibleBars.map(bar=>bar[0]),
      scaleScope:adamPriceScaleScope(),manualScale:Boolean(manualPriceRange),
      visibleCandles:['candles','hollow','heikin'].includes(chartType)&&candleRight>16&&bottom>14?
        adamVisibleCandleCount(priceBars,closedBars.length,scale):null};
    const breaks=chartDiscontinuities(visibleBars,loadedInterval);
    // A candle's reading retains its known preceding gap even when zoom hides that predecessor.
    const leftEdgeGap=firstVisible>0&&chartDiscontinuities(
      [data[firstVisible-1],visibleBars[0]],loadedInterval).length>0;
    const gapBeforeIndex=index=>index===0?leftEdgeGap:breaks.includes(index);
    const tickCount = Math.max(4, Math.min(14, Math.floor(height / 49)));
    const labelCount = Math.min(tickCount, visibleBars.length);
    const timeTicks = Array.from({ length: labelCount }, (_, index) =>
      Math.round(index * (visibleBars.length - 1) / Math.max(1, labelCount - 1)));
    const visibleTimeTicks = width < 510 ? [0, visibleBars.length - 1] : timeTicks;
    context.fillStyle = chartAppearance.axisBackground;
    context.fillRect(right, 0, width - right, height);
    context.fillRect(0, bottom, width, height - bottom);
    context.fillStyle = '#2b2e33';
    context.fillRect(right, 0, 1, bottom);
    context.fillRect(0, bottom, width, 1);
    if (showLayer('sessions')) {
      visibleBars.forEach(([time], index) => {
        const session = nyWindow(time);
        if (session === 'outside') return;
        context.fillStyle = session === 'london' ? '#8abaff14' : '#ffcd8619';
        context.fillRect(position(index) - step / 2, 14, step + .25, bottom - 14);
      });
    }
    const spiderBand=showLayer('channelWatch')?
      showSpiderChannel(context,closedBars,{left:16,right,top:14,bottom,position,step,priceY}):null;
    if(!showLayer('channelWatch'))spiderChannelPanel?.update(null);
    priceAlarmPanel?.boundaries(spiderBand);
    const session=chartBreakoutContext?.session;
    if(showLayer('sessions')&&session&&!chartOffset&&replayEnd===null&&
        chartBreakoutContext.at===closedBars.at(-1)?.[0]+Number(loadedInterval)*60&&liveCandidateContext().kind==='ready'){
      const firstAfterClose=closedBars.findIndex(([at])=>at>=session.end);
      const x=firstAfterClose<0?right:Math.max(16,position(firstAfterClose)-step/2);
      const upperY=priceY(session.upper),lowerY=priceY(session.lower);
      const top=Math.max(14,upperY),base=Math.min(bottom,lowerY);
      if(base>top&&x<right){
        context.fillStyle='#88b7f316';context.fillRect(x,top,right-x,base-top);
        context.strokeStyle='#88b7f388';context.setLineDash([4,5]);
        for(const y of [upperY,lowerY]){
          if(y<14||y>bottom)continue;
          context.beginPath();context.moveTo(x,y);context.lineTo(right,y);context.stroke();
        }
        context.setLineDash([]);
      }
    }
    // A pending new plan may not borrow risk shading from a previously viewed journal replay.
    const activeLevels = fixed?(approved?fixed:null):
      savedConfirmed&&replayEnd!==null?tracked.entry.levels:null;
    if (!overlay?.plan && !chartOffset && activeLevels && (fixed||showLayer('levels'))) {
      const [entry, stop, target] = activeLevels;
      const entryY = priceY(entry);
      const areaStart = right * .73;
      for (const [level, tint] of [[stop, '#fa8aa523'], [target, '#73daba27']]) {
        const levelY = priceY(level);
        context.fillStyle = tint;
        context.fillRect(areaStart, Math.min(entryY, levelY), right - areaStart, Math.abs(entryY - levelY));
      }
    }
    if (showLayer('density')) {
      const bins = 24;
      const touches = Array(bins).fill(0);
      for (const bar of closedBars) {
        const occupied = new Set(bar.slice(1).map((price) => Math.max(0, Math.min(bins - 1, Math.floor((price - low) / span * bins)))));
        occupied.forEach((index) => touches[index]++);
      }
      const peak = Math.max(1, ...touches);
      touches.forEach((count, index) => {
        if (!count) return;
        const from = priceY(low + (index + 1) / bins * span);
        const to = priceY(low + index / bins * span);
        const intensity = count / peak;
        context.fillStyle = 'rgba(244, 172, 111,' + intensity * .28 + ')';
        context.fillRect(10, from, (right - 10) * intensity, to - from);
      });
    }
    if(chartAppearance.verticalGrid)for (const tick of visibleTimeTicks) {
      context.fillStyle = chartAppearance.gridColor;
      context.fillRect(position(tick), 14, 1, bottom - 14);
    }
    const priceStep = priceTickStep(scaledSpan, tickCount);
    const firstTick = Math.ceil(scale.min / priceStep);
    const lastTick = Math.floor(scale.max / priceStep);
    for (let tick = firstTick; tick <= lastTick && tick - firstTick < 20; tick++) {
      const value = tick * priceStep;
      const vertical = priceY(value);
      context.save();
      context.font=axisFont;
      context.fillStyle=chartAppearance.axisText;
      context.fillText(priceText(value), right + 6, vertical + 4);
      context.restore();
      if(chartAppearance.horizontalGrid){
        context.fillStyle=chartAppearance.gridColor;
        context.fillRect(10, vertical, right - 10, 1);
      }
    }
    if(chartAppearance.watermark&&width>400&&height>250){
      context.save();context.textAlign='center';context.fillStyle='rgba(193,199,211,.044)';
      context.font='650 '+Math.min(30,Math.max(18,Math.round(width/43)))+'px system-ui';
      const minutes=Number(loadedInterval);
      const period=minutes%60===0?minutes/60+'h':minutes+'m';
      context.fillText(currentSymbol()[0]+' · '+period,right/2,bottom/2);
      context.restore();
    }
    if (band.length) {
      context.save();
      context.strokeStyle = '#ac99e0';
      context.setLineDash([5, 4]);
      for (const value of band) {
        const vertical = priceY(value);
        context.beginPath();
        context.moveTo(10, vertical);
        context.lineTo(right, vertical);
        context.stroke();
        context.fillStyle = '#c9bcf7';
        context.fillText(priceText(value), right + 6, vertical + 4);
      }
      context.restore();
    }
    if (showSpiderRange) {
      const recent = closedBars.slice(-24);
      const rangeHigh = Math.max(...recent.map((bar) => bar[2]));
      const rangeLow = Math.min(...recent.map((bar) => bar[3]));
      const from = position(closedBars.length - recent.length);
      tracePoints.push([from, priceY(rangeHigh), right, colors.liquidity,
        chartLabel('Price range high') + ' · ' + priceText(rangeHigh)]);
      if (rangeLow < rangeHigh) tracePoints.push([from, priceY(rangeLow), right, colors.liquidity,
        chartLabel('Price range low') + ' · ' + priceText(rangeLow)]);
    }
    visibleMarks.forEach(([kind, value, label, start = 0, bottomValue, end, lineColor,isTrigger,spiderRole]) => {
      const from = position(Math.max(0, start - firstVisible));
      const vertical = priceY(value);
      const destination = end === undefined ? right : position(end - firstVisible);
      if (bottomValue !== undefined && progress === 1) {
        context.fillStyle = colors[kind] + '21';
        context.fillRect(from, vertical, Math.max(4, destination - from), priceY(bottomValue) - vertical);
      }
      // Give the selected plan first claim on labels without changing its draw order.
      tracePoints.push([from, vertical, destination, lineColor??colors[kind], chartLabel(label),
        undefined, null, kind==='levels'&&Boolean(fixed||tracked),isTrigger,spiderRole]);
    });
    const anchor = analysis?.lab?.anchor;
    if (!chartOffset && showLayer('gann') && anchor && anchor.index >= firstVisible && anchor.index < ending - 1) {
      const entered = byId('gann-scale').valueAsNumber;
      const unit = entered > 0 ? entered : analysis.atr / 6;
      const anchorY = priceY(anchor.price);
      const from = position(anchor.index - firstVisible);
      const available = ending - 1 - anchor.index;
      [[.5, '1×2'], [1, '1×1'], [2, '2×1']].forEach(([rate, label]) => {
        const outcome = priceY(anchor.price - anchor.side * unit * rate * available);
        const boundary = outcome > bottom ? bottom : outcome < 14 ? 14 : outcome;
        const portion = outcome === anchorY ? 1 : Math.max(0, Math.min(1, (boundary - anchorY) / (outcome - anchorY)));
        if (portion > 0) tracePoints.push([from, anchorY, from + available * step * portion, colors.gann, label, boundary]);
      });
    }
    // Mark the compressed time interval without inserting a fictitious candle.
    if(breaks.length){
      context.save();context.setLineDash([2,4]);context.strokeStyle='#b0a8d675';
      context.beginPath();
      for(const index of breaks){const x=position(index)-step*.5;context.moveTo(x,14);context.lineTo(x,bottom);}
      context.stroke();context.restore();
    }
    context.save();context.beginPath();context.rect(10,14,right-10,bottom-14);context.clip();
    const alternatePriceView=priceViewGeometry(chartType,visibleBars,{closedCount:closedBars.length,breaks,position,priceY,step});
    if(alternatePriceView){
      paintPriceView(context,alternatePriceView);
    }else if (chartType==='area'){
      drawSegmentedClose(context,visibleBars,position,priceY,bottom,breaks);
    }else if(chartType==='line'){
      context.strokeStyle='#a8c5ff';context.lineWidth=1.8;context.beginPath();
      visibleBars.forEach((bar,i)=>{
        if(!i||breaks.includes(i))context.moveTo(position(i),priceY(bar[4]));
        else context.lineTo(position(i),priceY(bar[4]));
      });
      context.stroke();
    }else priceBars.forEach(([, open, highValue, lowValue, close], index) => {
      const horizontal = position(index);
      const top = priceY(Math.max(open, close));
      const forming = openBar && index === visibleBars.length-1;
      context.fillStyle = forming ? '#a3d6ff' : close >= open ? '#0ba994' : '#f34d5d';
      context.fillRect(horizontal - .5, priceY(highValue), 1, Math.max(1, priceY(lowValue) - priceY(highValue)));
      const bodyWidth = Math.max(1.25, Math.min(15, step * .68));
      const bodyHeight=Math.max(1.5,priceY(Math.min(open,close))-top);
      if(chartType==='ohlc'){
        context.fillRect(horizontal-bodyWidth/2,priceY(open),bodyWidth/2,1.4);
        context.fillRect(horizontal,priceY(close),bodyWidth/2,1.4);
      }else if(forming||chartType==='hollow'&&close>=open){
        context.strokeStyle=context.fillStyle;
        context.strokeRect(horizontal-bodyWidth/2,top,bodyWidth,bodyHeight);
      } else context.fillRect(horizontal-bodyWidth/2,top,bodyWidth,bodyHeight);
    });
    context.restore();
    drawClosedSmaLayers(context,{data,firstVisible,ending,position,priceY,right,bottom,showLayer});
    drawAdamAverage(context,{data,firstVisible,ending,position,priceY,right:candleRight,bottom});
    if(chartType==='heikin'){
      context.fillStyle='#c4cbd8';
      context.fillText(phrase('Heikin Ashi · synthetic','Heikin Ashi · sentetik'),16,11);
    }else if(alternatePriceView&&['columns','baseline'].includes(chartType)&&alternatePriceView.anchor!==null){
      context.save();
      context.fillStyle='#c4cbd8';
      context.fillText(phrase('Base: first visible close ','Baz: görünen ilk kapanış ')+priceText(alternatePriceView.anchor),16,11);
      context.restore();
    }
    const last = visibleBars.at(-1);
    const linePrice=tick?.price??last[4];
    const lastY=priceY(linePrice);
    const candleColor = linePrice >= last[1] ? '#077a69' : '#b83148';
    if(chartAppearance.priceLine&&lastY>=23&&lastY<=bottom-10){
      context.strokeStyle = candleColor + '91';
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(10, lastY);
      context.lineTo(right, lastY);
      context.stroke();
      context.setLineDash([]);
    }
    if(chartAppearance.priceLabel&&lastY>=23&&lastY<=bottom-10){
      context.save();context.font=axisFont;
      context.fillStyle = candleColor;
      context.fillRect(right + 2, lastY - 9, width - right - 3, 18);
      context.fillStyle = '#ffffff';
      context.fillText(priceText(linePrice), right + 6, lastY + 4);
      context.restore();
    }
    context.save();context.font=axisFont;
    const timeLabels=[...new Set(visibleTimeTicks)].map(index=>{
      const label=axisCandleLabel(visibleBars[index][0],language?'tr-TR':'en-GB',chartAppearance.zone);
      const width=context.measureText(label).width;
      const left=Math.max(10,Math.min(position(index)-width/2,right-width));
      return {label,left,end:left+width};
    });
    const firstTime=timeLabels[0],lastTime=timeLabels.at(-1),timeGap=6;
    const paintTime=({label,left})=>context.fillText(label,left,height-9);
    context.fillStyle=chartAppearance.axisText;
    if(firstTime!==lastTime&&firstTime.end+timeGap<=lastTime.left&&lastTime.end<=right){
      // Keep the range endpoints, then use only intermediate labels with room.
      paintTime(firstTime);
      let previousTime=firstTime;
      for(const item of timeLabels.slice(1,-1)){
        if(item.left<previousTime.end+timeGap||item.end+timeGap>lastTime.left)continue;
        paintTime(item);
        previousTime=item;
      }
      paintTime(lastTime);
    }else if(lastTime&&lastTime.end<=right){
      paintTime(lastTime);
    }
    context.restore();
    let displayedCandle=last,displayedIndex=visibleBars.length-1;
    const keyboardIndex=document.activeElement===chart&&keyboardCandle!==null?
      closedBars.findIndex(bar=>bar[0]===keyboardCandle):-1;
    if(keyboardCandle!==null&&document.activeElement===chart){
      if(keyboardIndex<0){
        keyboardCandle=null;
        candleKeyboardStatus.textContent='';
        byId('quote').textContent=restingQuote();
      }else{
        const bar=closedBars[keyboardIndex];
        const reading=[phrase('Closed candle · ','Kapanmış mum · ')+timeLabel(bar[0]),
          ...(gapBeforeIndex(keyboardIndex)?[phrase('Time gap before','Öncesinde zaman boşluğu')]:[]),
          phrase('Open ','Açılış ')+priceText(bar[1]),phrase('High ','En yüksek ')+priceText(bar[2]),
          phrase('Low ','En düşük ')+priceText(bar[3]),phrase('Close ','Kapanış ')+priceText(bar[4])].join(' · ');
        if(candleKeyboardStatus.textContent!==reading)candleKeyboardStatus.textContent=reading;
      }
    }
    // A touch selects a candle, not a pixel that can move onto another candle on the next tick.
    let cursor=hovered;
    if(cursor?.time!==undefined){
      const touchIndex=visibleBars.findIndex(bar=>bar[0]===cursor.time);
      if(touchIndex>=0)cursor={x:position(touchIndex),y:priceY(visibleBars[touchIndex][4])};
      else{
        cursor=hovered=null;
        byId('quote').textContent=restingQuote();
      }
    }
    cursor??=keyboardIndex>=0?{x:position(keyboardIndex),y:priceY(closedBars[keyboardIndex][4])}:null;
    const activeIndex=cursor?candleIndexAt(chartFrame,cursor.x):-1;
    if (activeIndex>=0 && cursor.y >= 14 && cursor.y <= bottom) {
      const index = activeIndex;
      const bar = visibleBars[index];
      displayedCandle=bar;displayedIndex=index;
      context.strokeStyle = '#cdd9ff9e';
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(position(index), 14);
      context.lineTo(position(index), bottom);
      context.moveTo(10, cursor.y);
      context.lineTo(right, cursor.y);
      context.stroke();
      context.setLineDash([]);
      const price = high + span * .05 - (cursor.y - 14) * span * 1.1 / (bottom - 14);
      const marker=distinctTagY(cursor.y,lastY,{top:10,bottom:bottom-10});
      if(marker!==null){
        context.fillStyle='#334863';
        context.fillRect(right+2,marker-9,width-right-2,18);
        context.fillStyle='#fff';
        context.fillText(priceText(price),right+6,marker+4);
      }
      const hoverTime = axisCandleLabel(bar[0],language?'tr-TR':'en-GB',chartAppearance.zone);
      const tagWidth = context.measureText(hoverTime).width + 12;
      const tagLeft = Math.max(1, Math.min(position(index) - tagWidth / 2, right - tagWidth));
      context.fillStyle = '#334863';
      context.fillRect(tagLeft, bottom + 4, tagWidth, 21);
      context.fillStyle = '#fff';
      context.fillText(hoverTime, tagLeft + 6, bottom + 18);
      byId('quote').textContent = (bar===openBar?phrase('Open candle · ','Açık mum · '):'')+timeLabel(bar[0]);
    }
    paintManualMarketDrawings(context,{frame:chartFrame,first:firstVisible,priceY,position,getBarIndex:time=>{
      if(openBar?.[0]===time)return firstVisible+closedBars.length;
      let left=0,right=data.length-1;
      while(left<=right){
        const mid=(left+right)>>>1,value=data[mid][0];
        if(value===time)return mid;
        if(value<time)left=mid+1;else right=mid-1;
      }
      return -1;
    }},{...marketDrawings.get(),items:marketDrawings.visibleItems()});
    for(const overlay of overlays){
      const {frame,plan,examples,watch,anchor}=overlay;
      const anchorItem=anchor?anchorDrawingItem(anchor.proof,{
        xFor:time=>{const i=closedBars.findIndex(bar=>bar[0]===time);return i<0?NaN:position(i);},
        yFor:priceY,left:marketClip[0],top:marketClip[1],right:marketClip[2],bottom:marketClip[3],
        title:anchor.label
      }):null;
      const items=anchor?(anchorItem?[anchorItem]:[]):plan?['entry','stop','target'].map(k=>({x:candleRight,end:right,y:priceY(plan.levels[k]),base:priceY(plan.levels.entry)})):
        watch?.channel?.request?.fx?fxChannelPlotItems(watch.channel.levels,closedBars,{
          channels:watch.channel.channels,step:watch.channel.interval*60,
          position,priceY,title:(role,price,scope)=>(scope==='main'?phrase('Main','Ana'):phrase('Local','Ara'))+' · '+
            (role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin'))+' '+priceText(price)}):
        watch?.channel?.request?.kind==='slopedChannel'?slopedChannelPlotItems(watch.channel.levels,closedBars,{
          position,priceY,title:(role,price)=>(role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin'))+' · '+priceText(price)}):
        watch?.channel?watch.channel.levels.map(({role,price,name})=>({x:16,end:right,y:priceY(price),base:priceY(price),channelRole:role,
          title:(name??(role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin')))+' · '+priceText(price)})):
        watch?[{x:16,end:right,y:priceY(watch.price),base:priceY(watch.price),title:phrase('Watch','İzleme')+' · '+priceText(watch.price)}]:
        examples.map(e=>({x:position(e.start-firstVisible),
          end:position(Math.min(ending-1,e.type==='fvg'||e.type==='ob'?e.start+12:e.at)-firstVisible),
          y:priceY(e.price),base:priceY(e.low??e.price),title:e.label+(e.side==='up'?' ↑':' ↓')}));
      const previousPaint=guidedPaint;
      guidedPaint=()=>{
        previousPaint?.();
        const visible=paintGuidedPlot(context,{frame,plan,items,box:marketClip,priceText,phrase,animate:overlay.running&&motionAllowed()});
        overlay.visible=visible;
        if(visible&&!overlay.running&&!overlay.reversing)clearGuided.hidden=false;
        if(visible&&frame.done&&!overlay.reversing){
          clearGuided.hidden=false;
          clearGuided.textContent=phrase('Clear ADAM overlay ×','ADAM çizimini kaldır ×');
        }
      };
    }
    drawingTools?.paintCursor(context);
    showOHLC(displayedCandle,{forming:displayedCandle===openBar,gapBefore:gapBeforeIndex(displayedIndex)});
  }
  touchPriceAxis?.sync();
  if(currentScenarioWeave)currentScenarioWeave.projectedRoles=adamProjectedRoles(tracePoints,marketClip);
  const weave=scenarioSpider.frame();
  const cursor = progress * tracePoints.length;
  const plotClip=screenshotClip||marketClip;
  const [labelLeft, labelTop, labelRight, labelBottom] = plotClip || [0, 0, width, height];
  if (plotClip) {
    context.save();
    context.beginPath();
    context.rect(labelLeft, labelTop, labelRight - labelLeft, labelBottom - labelTop);
    context.clip();
  }
  const labelRows = [], labels = [];
  const reserveLabel = ([,vertical,to,color,label,endY=vertical,,priority], index) => {
    const labelWidth = context.measureText(label).width;
    if (labelWidth + 8 > labelRight - labelLeft) return;
    const labelX = Math.max(labelLeft + 4, Math.min(labelRight - labelWidth - 4, to - labelWidth - 7));
    const baseline = Math.max(labelTop + 13, Math.min(labelBottom - 7, endY - 5));
    const conflicts = (candidate) => labelRows.some((row) => Math.abs(row - candidate) < 15);
    const candidates = [baseline, baseline - 16, baseline + 16, baseline - 32, baseline + 32];
    // Selected levels may use any free row when they share the same price.
    if (priority) for(let offset=48;offset<=labelBottom-labelTop+16;offset+=16)
      candidates.push(baseline-offset,baseline+offset);
    const labelY = candidates.find((candidate) => candidate >= labelTop + 13 && candidate <= labelBottom - 7 && !conflicts(candidate));
    if (labelY === undefined) return;
    labelRows.push(labelY);
    labels.push({index,to,endY,color,label,labelWidth,labelX,labelY});
  };
  // Reserve selected scenario labels independently of indicator count and animation.
  tracePoints.forEach((point,index)=>{if(point[7])reserveLabel(point,index);});
  tracePoints.forEach((point,index)=>{if(!point[7]&&cursor-index>=1)reserveLabel(point,index);});
  tracePoints.forEach(([from, vertical, to, color, label, toY = vertical, wickX = null, , isTrigger,role], index) => {
    const fraction = role?(weave?weave.amounts[role]??0:1):Math.max(0, Math.min(1, cursor - index));
    if (!fraction) return;
    const previous = role ? null : tracePoints[index - 1];
    const readingLines = view==='image' && imageDisplayMode==='detected';
    const drawing = previous ? Math.max(0, (fraction - .19) / .81) : fraction;
    const end = from + (to - from) * drawing;
    const endY = vertical + (toY - vertical) * drawing;
    if (readingLines) {
      // A dark stroke underneath keeps measured levels visible on white or light screenshots.
      context.save();
      context.strokeStyle='#0c1424eb';
      context.lineWidth=3.7;
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(from,vertical);
      context.lineTo(end,endY);
      context.stroke();
      context.restore();
    }
    context.strokeStyle = color;
    context.fillStyle = color;
    context.save();
    context.setLineDash(isTrigger?[8,4]:[5,4]);
    if(isTrigger)context.lineWidth=1.7;
    context.beginPath();
    context.moveTo(from, vertical);
    context.lineTo(end, endY);
    context.stroke();
    context.restore();
    if (fraction === 1) {
      if(readingLines&&Number.isFinite(wickX)){
        context.save();
        context.beginPath();
        context.arc(wickX,vertical,3.3,0,Math.PI*2);
        context.fillStyle=color;
        context.fill();
        context.lineWidth=1.6;
        context.strokeStyle='#0c1424';
        context.stroke();
        context.restore();
      }
    }
    if (fraction < 1&&!role) {
      if (previous && fraction < .19) {
        const travel = fraction / .19;
        const previousY = previous[5] ?? previous[1];
        moveSpider(previous[2] + (from - previous[2]) * travel, previousY + (vertical - previousY) * travel, 180);
      } else moveSpider(end, endY, Math.atan2(toY - vertical, to - from) * 180 / Math.PI);
    }
  });
  if(weave){
    const head=scenarioSpiderLocation(weave,tracePoints.filter(point=>point[9])
      .map(point=>({left:point[0],y:point[1],right:point[2],role:point[9]})));
    if(head)moveSpider(head.x,head.y,head.heading);
  }
  // Paint labels last so a later indicator stroke cannot cross their text.
  for (const {index,to,endY,color,labelY} of labels) {
    const role=tracePoints[index][9];
    if(role?(Boolean(weave)&&weave.amounts[role]<1):cursor-index<1)continue;
    if (Math.abs(labelY + 5 - endY) > 8) {
      const elbow=Math.max(labelLeft,Math.min(labelRight-1,to));
      context.strokeStyle = color + '87';
      context.beginPath();
      context.moveTo(elbow, endY);
      context.lineTo(elbow, labelY - 3);
      context.lineTo(Math.max(labelLeft,elbow - 5), labelY - 3);
      context.stroke();
    }
  }
  for (const {index,color,label,labelWidth,labelX,labelY} of labels) {
    const role=tracePoints[index][9];
    if(role?(Boolean(weave)&&weave.amounts[role]<1):cursor-index<1)continue;
    context.fillStyle = '#101828ed';
    context.fillRect(labelX - 3, labelY - 10, labelWidth + 6, 13);
    context.fillStyle = color;
    context.fillText(label, labelX, labelY);
  }
  if (plotClip) context.restore();
  byId('trace').disabled = view === 'image' ? !capture.naturalWidth : bars.length === 0;
  if(currentScenarioWeave)byId('trace').title=phrase('Redraw the scenario with Spider','Örümcek ile senaryoyu yeniden çiz');
  else byId('trace').removeAttribute('title');
  byId('undo').disabled = !manualLines.length;
  guidedPaint?.();
  comparisonPaint?.();
  objectTreePanel?.refresh();
}

function trace({scenarioReplay=false}={}) {
  if(view==='bars'&&currentScenarioWeave){
    if(scenarioReplay&&scenarioSpider.present(currentScenarioWeave,{replay:true}))return;
    // Automatic market refresh does not restart the selected scenario or sweep unrelated layers.
    draw();
    return;
  }
  scenarioSpider.stop();
  cancelAnimationFrame(animation);
  const screenshot = view === 'image';
  const finish = () => {
    progress = 1;
    evidenceFraction = 1;
    spider.classList.remove('active');
    stage.classList.remove('incoming');
    if (screenshot) showPhase(imageMarks.length ? 'ready' : 'unclear', 1);
    draw();
  };
  if (screenshot && imageDisplayMode === 'detected' && imageStructure && motionAllowed()) {
    const detected=imageCandles.filter(Boolean).map(c=>[(c.left+c.right)/2,(c.bodyTop+c.bodyBottom)/2]);
    if (detected.length>=12) {
      const image=imageUrl;
      const started=performance.now();
      spider.classList.add('active');
      const frame=timestamp=>{
        if(view!=='image'||image!==imageUrl||imageDisplayMode!=='detected'||!motionAllowed()) return finish();
        const [left,top,width,height]=imageBounds(chart.clientWidth,chart.clientHeight);
        const fraction=Math.max(0,Math.min(1,(timestamp-started)/1150));
        const offset=fraction*(detected.length-1);
        const a=detected[Math.floor(offset)],b=detected[Math.ceil(offset)];
        const mix=offset%1;
        moveSpider(left+width*(a[0]+(b[0]-a[0])*mix),top+height*(a[1]+(b[1]-a[1])*mix),
          Math.atan2((b[1]-a[1])*height,(b[0]-a[0])*width)*180/Math.PI);
        showPhase('hunt',fraction);
        if (fraction<1) animation=requestAnimationFrame(frame);
        else finish();
      };
      animation=requestAnimationFrame(frame);
      return;
    }
  }
  if ((screenshot && imageDisplayMode !== 'estimated') || (!tracePoints.length && !screenshot) || !motionAllowed()) {
    finish();
    return;
  }
  progress = 0;
  evidenceFraction = screenshot ? 0 : 1;
  spider.classList.add('active');
  const started = performance.now();
  const searchTime = screenshot ? 1900 : 0;
  const drawingTime = tracePoints.length ? Math.min(4600, 550 + tracePoints.length * 470) : 0;
  function frame(timestamp) {
    const elapsed = Math.max(0, timestamp - started);
    if (elapsed >= searchTime + drawingTime) {
      finish();
      return;
    }
    if (screenshot && elapsed < searchTime) {
      const [left, top, width, height] = imageBounds(chart.clientWidth, chart.clientHeight);
      evidenceFraction = Math.min(1, elapsed / searchTime);
      const position = evidenceFraction * Math.max(0, imageEvidence.length - 1);
      const point = imageEvidence[Math.floor(position)];
      const next = imageEvidence[Math.ceil(position)] || point;
      if (point) {
        const mix = position % 1;
        const heading = Math.atan2((next[1] - point[1]) * height, (next[0] - point[0]) * width) * 180 / Math.PI;
        const stride = Math.sin(position * Math.PI * 2) * 2.8;
        moveSpider(left + width * (point[0] + (next[0] - point[0]) * mix), top + height * (point[1] + (next[1] - point[1]) * mix) + stride, heading);
      } else moveSpider(left + width * (.1 + evidenceFraction * .8), top + height * (.5 + Math.sin(evidenceFraction * Math.PI * 3) * .15));
      showPhase('hunt', evidenceFraction * .64);
    } else {
      evidenceFraction = 1;
      progress = Math.min(1, (elapsed - searchTime) / drawingTime);
      if (screenshot) showPhase('weave', .64 + progress * .36);
    }
    draw();
    animation = requestAnimationFrame(frame);
  }
  animation = requestAnimationFrame(frame);
}

function renderStyleStudy(data) {
  const panel = byId('style-study');
  const minutes = Number(loadedInterval);
  const study = view === 'bars' ? readTradingStyle(data, minutes) : null;
  panel.hidden = !study;
  styleRange = study?.range ?? null;
  const toggle = byId('style-range-toggle');
  toggle.hidden = !styleRange;
  toggle.textContent = showStyleRange ? phrase('Hide band', 'Bandı gizle') : phrase('Show band on chart', 'Bandı grafikte göster');
  toggle.setAttribute('aria-pressed', String(showStyleRange));
  if (!study) return;
  const name = minutes === 60 ? phrase('Day trade · New York range', 'Gün içi · New York bandı') :
    minutes === 240 ? phrase('Swing · Trend and channel', 'Swing · Trend ve kanal') :
      phrase('Scalp · Momentum', 'Scalp · Momentum');
  byId('style-study-title').textContent = name;
  const direction = study.bias === 'up' ? phrase('Upward', 'Yukarı') :
    study.bias === 'down' ? phrase('Downward', 'Aşağı') : phrase('Mixed', 'Karışık');
  const rangeText = study.range?.map(value=>priceText(value)).join(' – ');
  let reading = study.kind === 'day' ? (study.bias === 'wait' ? phrase('Close inside the band', 'Kapanış bant içinde') :
    study.bias === 'up' ? phrase('Close above the band', 'Kapanış bant üstünde') : phrase('Close below the band', 'Kapanış bant altında')) : direction;
  let details = '';
  if (study.kind === 'day') details = '10:00–11:00 New York · ' + rangeText;
  if (study.kind === 'session' || study.kind === 'missing') {
    reading = phrase('Waiting for the 10:00–11:00 New York candle', 'New York 10.00–11.00 mumu bekleniyor');
    details = phrase('Available during the New York study window, ending at 16:00.', 'New York inceleme penceresi 16.00’da sona erer.');
  }
  if (study.kind === 'short') reading = phrase('Closed candles required · ', 'Gereken kapalı mum · ') + study.required;
  if (study.averages) details = (minutes === 240 ? 'EMA 20/50 · ' : 'EMA 9/21 · ') + study.averages.map(value=>priceText(value)).join(' / ');
  if (study.kind === 'swing') details += phrase(' · Prior 20-candle channel ', ' · Önceki 20 mumun kanalı ') + rangeText;
  if (study.kind === 'scalp' && study.extended) reading += phrase(' · Price stretched from EMA 9', ' · Fiyat EMA 9’dan uzak');
  byId('style-study-reading').textContent = reading;
  byId('style-study-details').textContent = details;
}

function refreshFrozenTradePanel() {
  const context={
    symbol:currentSymbol()[0],interval:loadedInterval,source,view,replay:replayEnd!==null,
    state,panned:chartOffset!==0,feedPaused:navigator.onLine===false||!autoFollow||Boolean(feedWarning)||
      Boolean(frozenTradePlan&&liveCandidateContext().kind!=='ready'),
  };
  const now=Date.now()/1000;
  const reading=pinnedTradeView(frozenTradePlan,context,bars,{now});
  if(reading?.canStudy&&frozenTradePlan&&spiderDecision?.state==='ready'){
    reading.indicators={agreement:scenarioIndicatorStatus(spiderDecision,frozenTradePlan.direction>0?'up':'down'),
      rsi:spiderDecision.rsi?.value,atr:spiderDecision.atr?.value};
  }
  latestFrozenRead=reading?{plan:frozenTradePlan,read:reading}:null;
  const adaptiveOptions={now,baseline:reading,cost:historicalSettings().total};
  const trialContext=adaptiveContextInput(context,now);
  latestAdaptiveRead=currentChartLevelMode()==='adaptive'&&frozenTradePlan?
    {plan:frozenTradePlan,obs:adaptiveObservation(frozenTradePlan,trialContext,bars,adaptiveOptions)}:null;
  if(latestAdaptiveRead?.obs?.kind==='no-context'&&!trialContext.nativeAdaptive)requestAdaptiveHourly(trialContext,now);
  const display=reading&&currentChartLevelMode()==='adaptive'?displayedChartLevels(frozenTradePlan):null;
  updateTradeFollow(reading?frozenTradePlan:null,reading,display);
  updateAdaptiveObserver(frozenTradePlan,trialContext,bars,adaptiveOptions);
  if(view==='bars'||chartLevelNote)renderChartLevelStatus(chartLevelStatus());
}

function render() {
  renderFavoriteWatch();
  chartTabs?.refresh();
  renderMacroSymbol();
  if(view==='bars')refreshMarketReference();
  const local=source==='CSV' && view==='bars' && state==='ready' && replayEnd===null && chartOffset===0 && bars.length;
  updateBrokerPriceCompare(local?{symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker,series:bars}:null);
  const refreshControl = byId('refresh');
  refreshControl.textContent = source==='CSV' && view==='bars' ?
    phrase('Return to public chart','Piyasa grafiğine dön') : phrase('Refresh','Yenile');
  const messages = {
    loading: phrase('Loading candles…', 'Mumlar yükleniyor…'),
    error: (navigator.onLine===false?phrase('No internet connection.','İnternet bağlantısı yok.'):
      scanIssueMessage(feedIssue,phrase)||phrase('Market feed unavailable.','Piyasa verisine ulaşılamadı.'))+
      ' '+phrase('You can retry or open the external chart.','Tekrar deneyebilir veya harici grafiği açabilirsin.'),
  };
  capture.hidden = view !== 'image';
  byId('chart-types').hidden = view !== 'bars';
  byId('setup-model').closest('label').hidden = view === 'image';
  byId('chart-tools').hidden = view !== 'bars';
  chart.classList.toggle('market-chart', view === 'bars');
  if (view==='bars') chart.tabIndex=0;
  const described = new Set((chart.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  described.delete(candleKeyboardGuide.id);
  if(view==='bars'&&bars.length){
    chart.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End');
    candleKeyboardGuide.textContent=phrase('Use left and right arrows to read closed candles. Home and End select the first and last visible closed candles.',
      'Kapanmış mumları okumak için sağ ve sol okları kullan. Home ve End görünen ilk ve son kapanmış mumu seçer.');
    described.add(candleKeyboardGuide.id);
  }else{
    chart.removeAttribute('aria-keyshortcuts');
    keyboardCandle=null;
  }
  if(described.size) chart.setAttribute('aria-describedby',[...described].join(' '));
  else chart.removeAttribute('aria-describedby');
  if(keyboardCandle===null) candleKeyboardStatus.textContent='';
  byId('chart-navigation').hidden = view !== 'bars' || !bars.length;
  updateNavigation();
  byId('replay').hidden = view !== 'bars' || bars.length < 13;
  if (byId('replay').hidden) stopReplay();
  renderReplayButton();
  showUploadStatus(uploadMessage);
  if (!byId('replay').hidden) {
    const position = replayEnd ?? bars.length;
    const slider = byId('replay-position');
    slider.max = bars.length;
    slider.value = position;
    const replayLabel=replayEnd===null?phrase('Latest','Son mum'):position>=bars.length?
      phrase('Replay finished · Return to latest to resume','Tekrar bitti · Devam etmek için Son mum’a dön'):position+'/'+bars.length;
    const visibleTime=timeLabel(bars[position-1][0]);
    const replayState=replayEnd===null?phrase('Latest candle','Son mum'):
      position===bars.length?phrase('Replay finished','Mum tekrarı bitti'):phrase('Replay candle','Tekrarlanan mum');
    const accessibleReplay=replayState+' '+position+'/'+bars.length+' · '+visibleTime;
    if(slider.getAttribute('aria-valuetext')!==accessibleReplay)
      slider.setAttribute('aria-valuetext',accessibleReplay);
    byId('replay-time').textContent = replayLabel + ' · ' + visibleTime;
    byId('step-back').disabled = position <= 12;
    byId('step-forward').disabled = position >= bars.length;
    byId('latest').disabled = replayEnd === null;
  }
  byId('scan-console').hidden = view !== 'image';
  if (view === 'image') showPhase(scanPhase, scanFraction);
  if (view === 'image') {
    calibrationStatus(false);
    renderAxisStatus();
  }
  stage.classList.toggle('capture-mode', view === 'image');
  messages['archive-only'] = phrase('No live 1-minute feed. Open Files for a CSV or History to import the broker archive.', 'Canlı 1 dk verisi yok. CSV için Dosyalar, aracı kurum arşivi için Geçmiş panelini aç.');
  byId('empty').hidden = view === 'image' || !messages[state];
  byId('empty').textContent = messages[state] || '';
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  byId('clear-focus').disabled = !focusArea;
  byId('quote').textContent = view === 'image' ? (selecting ? phrase('Click two opposite corners of the chart area', 'Grafik alanının karşılıklı iki köşesini seç') : phrase('Click the image to mark a level', 'Seviye çizmek için görsele tıkla')) : restingQuote();
  const data = revealed();
  analysis = analyze(data);
  renderTracking();
  report(analysis);
  renderSpiderDecision();
  syncRecentChartPlan();
  renderMarketBrief(analysis);
  refreshFrozenTradePanel();
  renderScenarioComparison();
  renderStyleStudy(data);
  renderLab(view === 'bars' ? analysis : null);
  renderReview(view === 'bars' ? analysis : null, data);
  renderBenchmark(data);
  renderPaperReplay(data);
  renderHistory();
  byId('journal-save').disabled = view !== 'bars' || !analysis;
  renderFeedControl();
  if (byId('journal').open) renderJournal();
  renderPairView();
  chartReadingDock?.refresh();
  focusWorkspace?.refresh();
  draw();
  if(chartQuestion?.marketCompare||chartQuestion?.symbolSwitch||chartQuestion?.historicalRange||chartQuestion?.layerCommand||chartQuestion?.layerInventory||chartQuestion?.namedLayerStatus||chartQuestion?.customSetupAnswer||chartQuestion?.statEvidence||chartQuestion?.streakStudy||chartQuestion?.candleStats||chartQuestion?.closedCandleReading||chartQuestion?.smaReading||chartQuestion?.rsiAtrReading||chartQuestion?.smaCrossReading||chartQuestion?.alertStatus||chartQuestion?.alarmDiagnosis||chartQuestion?.scopedMemoryRead||chartQuestion?.alertPreview||chartQuestion?.entryDiagnosis||chartQuestion?.channelSummary||chartQuestion?.fvgFollowup||chartQuestion?.fvgPick||chartQuestion?.fvgInventory||chartQuestion?.breakInventory||chartQuestion?.breakPick||chartQuestion?.breakExplanation||chartQuestion?.chartDataAnswer||chartQuestion?.dataTimingAnswer||chartQuestion?.candleStateAnswer||chartQuestion?.liveQuoteAnswer||chartQuestion?.chartIdentityAnswer||chartQuestion?.drawingOwnershipAnswer||chartQuestion?.plot||chartQuestion?.study||chartQuestion?.tradeProfile||chartQuestion?.imageMarket||chartQuestion?.imageMarketOrigin||chartQuestion?.historySummary||chartQuestion?.researchPreflight||chartQuestion?.researchCompare||chartQuestion?.pairSummary)renderChartAnswer(undefined,{afterDraw:true});
}

let adamRenderedPair=null,adamPairPaintedKey='',adamPairBlock=null;
function renderPairView({refreshPeer=true,catchUpTo=null}={}) {
  const panel = byId('pair-compare');
  if (!panel.open) return;
  const content = byId('pair-content');
  const status = byId('pair-status');
  const offline = navigator.onLine === false;
  const block=(reason,matched=null)=>({
    owner:objectTreeCurrentKey(adamPriceScaleScope()),choice:pairChoice,state,offline,reason,matched
  });
  adamPairBlock=null;
  const unavailable = (reason,message,matched) => {
    adamRenderedPair=null;
    adamPairBlock=block(reason,matched);
    content.hidden = true;
    status.textContent = message;
    byId('pair-cursor').textContent = '';
  };
  const offlineEmpty = () => unavailable('offline',phrase('Offline. No saved comparison candles are available.',
    'Çevrimdışı. Gösterilebilecek kayıtlı eş grafik mumu yok.'));
  if (view !== 'bars' || (source === 'CSV' && state === 'ready')) {
    unavailable('market',phrase('Open a market feed to see the paired chart.', 'Eş grafiği görmek için piyasa verisini aç.'));
    return;
  }
  if (state === 'loading') {
    if(offline)offlineEmpty();
    else unavailable('main-loading',phrase('Loading matching candles…', 'Eşleşen mumlar yükleniyor…'));
    return;
  }
  if(state!=='ready'){
    unavailable('main-unavailable',phrase('The current market chart is unavailable. Comparison is paused.',
      'Açık piyasa grafiğine ulaşılamıyor. Karşılaştırma duraklatıldı.'));
    return;
  }
  const selected = pairChoice && pairChoice !== currentSymbol()[0] ? instrumentsByName.get(pairChoice) : null;
  const [name] = currentSymbol();
  const [peer] = selected ? [selected.name] : peerSymbol();
  const companion = selected ? getCustomPair(selected,{refresh:refreshPeer,catchUpTo}) : { state: comparisonState, series: comparisonBars, source: comparisonSource };
  if(offline&&!companion.series.length){offlineEmpty();return;}
  if(!companion.series.length&&(companion.state==='idle'||(!selected&&companion.state==='loading'&&!comparisonController))){
    unavailable('peer-not-loaded',phrase('Comparison candles not loaded yet. Close and reopen this section to load them.',
      'Eş grafik mumları henüz yüklenmedi. Yüklemek için bu bölümü kapatıp aç.'));
    return;
  }
  if (companion.state === 'loading'&&!companion.series.length) {
    unavailable('peer-loading',phrase('Loading matching candles…', 'Eşleşen mumlar yükleniyor…'));
    return;
  }
  if (companion.state === 'error'&&!companion.series.length) {
    unavailable('peer-unavailable',phrase('Comparison feed unavailable. Choose another symbol or reopen the panel.',
      'Karşılaştırma verisine ulaşılamadı. Başka bir sembol seç veya paneli yeniden aç.'));
    return;
  }
  const main=chartHistoryPrefix(revealed(),chartOffset);
  const data = alignedCandles(main, companion.series);
  if (data[0].length < 12) {
    unavailable('not-aligned',phrase('At least 12 matching candles are needed.', 'En az 12 eşleşen mum gerekiyor.'),data[0].length);
    return;
  }
  if (pairError) {
    unavailable('renderer-error',phrase('Comparison chart unavailable. Close and reopen to retry.',
      'Karşılaştırma grafiğine ulaşılamadı. Tekrar denemek için paneli kapatıp aç.'));
    return;
  }
  content.hidden = false;
  byId('pair-left-name').textContent = name;
  byId('pair-right-name').textContent = peer;
  if (!pairCharts) {
    adamRenderedPair=null;
    adamPairBlock=block('renderer-starting');
    status.textContent = phrase('Opening comparison charts…', 'Karşılaştırma grafikleri açılıyor…');
    if (pairLoading) return;
    pairLoading = true;
    createPairCharts([byId('pair-left'), byId('pair-right')], (time, closes) => {
      const symbols = [byId('pair-left-name').textContent, byId('pair-right-name').textContent];
      byId('pair-cursor').textContent = Number.isFinite(time) ? [
        timeLabel(time),
        ...closes.map((close, index) => Number.isFinite(close) ? symbols[index] + ' ' + priceText(close, symbols[index]) : ''),
      ].filter(Boolean).join(' · ') : '';
    }).then((charts) => { pairCharts = charts; }).catch(() => { pairError = true; }).finally(() => {
      pairLoading = false;
      renderPairView();
    });
    return;
  }
  const {matched,gaps}=pairCoverage(data[0],Number(loadedInterval)*60);
  const cutoffLabel=chartOffset?phrase('Historical chart cutoff','Grafikteki geçmiş mum sınırı'):
    replayEnd!==null?phrase('Replay cutoff','Mum tekrarı sınırı'):'';
  const providerName=value=>value==='Kraken'?'Kraken':value==='biquote'?'Biquote':null;
  const leftSource=providerName(source),rightSource=providerName(companion.source);
  const sourceLabel=leftSource&&rightSource?
    ' · '+phrase('Sources: ','Kaynaklar: ')+name+' '+leftSource+' / '+peer+' '+rightSource+
      (leftSource!==rightSource?phrase(' (different feeds)',' (farklı veri akışları)'):''):'';
  const mainUpdate=({offline:['Offline; last matched candles are shown','Çevrimdışı; son eşleşen mumlar gösteriliyor'],
    stale:['Main feed · last known candles','Ana grafik · son bilinen mumlar'],
    paused:['Main feed · automatic refresh paused','Ana grafik · otomatik yenileme duraklatıldı'],
    closed:['Main market closed','Ana grafik · piyasa kapalı']})[chartDiagnosisMarket?.kind];
  const unavailableNow=chartDiagnosisMarket?.kind==='offline';
  const companionReadiness=describeMarketReadiness({source:companion.source,interval:Number(loadedInterval),
    lastOpen:companion.series.at(-1)?.[0],online:!unavailableNow,showSource:false});
  // An older peer window is evidence of age, not of a closed session.
  const olderCompanion=companion.state==='ready'&&companionReadiness.kind==='stale'?
    phrase(' · Companion candles are older; session not verified',' · Eş grafik mumları eski; seans teyitli değil'):'';
  const lastMatched=data[0].at(-1).time;
  const chartCutoff=main.at(-1)[0];
  const matchedLag=lastMatched<chartCutoff?' · '+phrase('Last matched candle: ','Eşleşen son mum: ')+timeLabel(lastMatched):'';
  const axis = panel.dataset.inlinePair?
    phrase(' matching candles · UTC · pan independently',' eşleşen mum · UTC · kaydırma bağımsız'):
    phrase(' matching candles · UTC · linked time axis',' eşleşen mum · UTC · eş zaman ekseni');
  status.textContent = matched+axis+' · '+loadedInterval+phrase('m',' dk')+sourceLabel+
    (cutoffLabel?' · '+cutoffLabel+': '+timeLabel(chartCutoff):'')+matchedLag+
    (gaps?' · '+gaps+phrase(' gap(s) between shared candles; sessions may differ',' eşleşme boşluğu; işlem saatleri farklı olabilir'):'')+
    (!cutoffLabel&&mainUpdate?' · '+phrase(...mainUpdate):'')+
    (!cutoffLabel&&!unavailableNow?(companion.state==='loading'?phrase(' · Companion updating; previous comparison shown',' · Eş grafik yenileniyor; önceki karşılaştırma gösteriliyor'):
      companion.state==='error'?phrase(' · Companion refresh failed; previous comparison shown',' · Eş grafik güncellenemedi; önceki karşılaştırma gösteriliyor'):olderCompanion):'');
  const scope=JSON.stringify([name,peer,loadedInterval,source,companion.source]);
  const key=pairedPriceKey(data,[scope,language]);
  const receipt={owner:objectTreeCurrentKey(adamPriceScaleScope()),choice:pairChoice,name,peer,interval:String(loadedInterval),
    matched,gaps,first:data[0][0].time,last:lastMatched,leftSource,rightSource};
  if(key===pairDataKey){
    adamRenderedPair=key===adamPairPaintedKey?receipt:null;
    return;
  }
  adamRenderedPair=null;
  pairDataKey = key;
  byId('pair-cursor').textContent = '';
  const change = new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
    style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2,
  });
  const moves = data.map((candles, index) => {
    const start = candles[0].close;
    const end = candles.at(-1).close;
    const label = start > 0 ? change.format((end - start) / start) : '—';
    return [name, peer][index] + ' ' + label;
  });
  byId('pair-performance').textContent = [...moves, phrase('same window', 'aynı zaman aralığı')].join(' · ');
  pairCharts.setData(data,[(price)=>priceText(price,name),(price)=>priceText(price,peer)],scope);
  adamPairPaintedKey=key;
  adamRenderedPair=receipt;
}

function getCustomPair(instrument,{refresh=true,catchUpTo=null}={}) {
  const lane=JSON.stringify([instrument.name,loadedInterval,request]);
  const previous=customPair, now=Date.now();
  if(!refresh||navigator.onLine===false)return previous?.lane===lane?previous:{state:'idle',series:[]};
  const {due,series}=pairFetchPolicy(previous,lane,marketRevision,now,catchUpTo);
  if(!due)return previous;
  previous?.controller?.abort();
  const controller=new AbortController(), interval=loadedInterval;
  const entry=customPair={lane,revision:marketRevision,startedAt:now,state:'loading',series,controller,source:series.length?previous.source:null};
  const symbol=markets[instrument.group].symbols[instrument.symbol];
  withinRequestBudget([controller.signal],10000,active=>fetchBars(symbol,interval,active))
    .then(data=>{
      if(customPair!==entry||controller.signal.aborted)return;
      if(entry.series.length&&(entry.source!==data.source||compareFeedRevision(entry.series,data.series)==='older'))throw Error('comparison-feed');
      entry.state='ready';entry.source=data.source;entry.series=data.series;
    }).catch(()=>{
      if(customPair===entry&&!controller.signal.aborted)entry.state='error';
    }).finally(()=>{
      if(customPair===entry&&!controller.signal.aborted){renderPairView();if(chartQuestion?.marketCompare)renderChartAnswer();}
    });
  return entry;
}

byId('pair-compare').addEventListener('toggle', () => {
  if (!byId('pair-compare').open) {
    pairError = false;
    if(customPair?.state==='loading'){
      customPair.controller.abort();
      if(customPair.series.length){customPair.state='error';customPair.startedAt=0;}
      else customPair=null;
    }else if(customPair?.state==='error')customPair.startedAt=0;
  }else{
    // Reopening is the explicit retry suggested by the comparison panel.
    // An already running request, custom pair or a local archive must not start it.
    if(!pairChoice&&!comparisonController&&['error','loading'].includes(comparisonState)&&view==='bars'&&state==='ready'&&
      source!=='CSV'&&navigator.onLine!==false&&isLiveInterval(loadedInterval))
      void updateDefaultComparison(loadedInterval,request,marketRequest.signal);
    renderPairView();
  }
});
byId('pair-choice').addEventListener('change', (event) => {
  pairChoice = event.target.value === currentSymbol()[0] ? '' : event.target.value;
  if(!pairChoice&&customPair?.state==='loading'){customPair.controller.abort();customPair=null;}
  event.target.value = pairChoice;
  renderPairView();
});

function resetTrace() {
  currentScenarioWeave=null;scenarioSpider.stop();
  cancelAnimationFrame(animation);
  spiderTravel = 0;
  previousSpiderPosition = null;
  showSpiderRange = false;
  progress = 1;
  evidenceFraction = 1;
  stage.classList.remove('incoming');
  spider.classList.remove('active');
}

function renewMarketRequest() {
  cancelWorkspaceResume();
  marketRequest.abort();
  marketRequest = new AbortController();
  stopHistorySearch();
  return ++request;
}

function refreshMarketReference() {
  const symbol = currentSymbol();
  const [name, , external] = symbol;
  byId('symbol-title').textContent = name === copperReference ? phrase('Aggregate copper · COPPERUSDT','Bileşik bakır · COPPERUSDT') :
    name === 'XCU/USD' ? phrase('OTC copper · XCUUSD','OTC bakır · XCUUSD') : name;
  const reference = byId('external');
  const copperPage = name === copperReference ? 'copperusdt' : name === 'XCU/USD' ? 'xcuusd' : '';
  reference.href = copperPage ? 'https://api.biquote.io/commodities/' + copperPage :
    external ? 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(external) :
    'https://www.tradingview.com/symbols/' + encodeURIComponent(symbolCode(symbol)) + '/';
  reference.title = copperPage ? phrase('biquote · provider reference','biquote · sağlayıcı referansı') :
    phrase('External reference · provider or contract can differ','Harici referans · sağlayıcı veya sözleşme farklı olabilir');
}

async function updateDefaultComparison(interval,selected,signal){
  const peer=peerSymbol();
  const lane=JSON.stringify([currentSymbol()[0],peer[0],interval]);
  comparisonController?.abort();
  const controller=comparisonController=new AbortController();
  const call=++comparisonRequest;
  comparisonLastStarted=Date.now();
  if(comparisonScope!==lane){comparisonScope=lane;comparisonBars=[];comparisonSource='';}
  comparisonState='loading';
  const current=()=>call===comparisonRequest&&request===selected&&view==='bars'&&!controller.signal.aborted;
  try{
    const {series,source:origin}=await withinRequestBudget([signal,controller.signal],10000,active=>fetchBars(peer,interval,active));
    if(!current())return;
    if(comparisonBars.length&&(origin!==comparisonSource||compareFeedRevision(comparisonBars,series)==='older'))
      throw Error('comparison-feed');
    comparisonBars=series;comparisonSource=origin;comparisonState='ready';
  }catch{
    if(!current())return;
    comparisonState='error';
  }finally{
    if(comparisonController===controller)comparisonController=null;
  }
  if(current()&&bars.length)render();
}

async function loadMarket({ keepCurrent = false, remember = true, retry = false, verifiedTabBars = null } = {}) {
  feedIssue=null;
  const retained = keepCurrent && state === 'ready' && source !== 'CSV' && bars.length ? bars : null;
  stopReplay();stopHistorySearch();
  feedWarning = false;
  uploadMessage = null;
  const selected = renewMarketRequest();
  const upload = ++chartUpload;
  refreshDue = 0;
  if(!retry)refreshFailures = 0;
  resetTrace();
  const symbol = currentSymbol();
  const [name] = symbol;
  if (pairChoice === name) {
    pairChoice = '';
    byId('pair-choice').value = '';
  }
  const interval = byId('lens').value;
  if (remember) rememberWorkspace(name, interval, isLiveInterval(interval) ? '' : archiveBroker());
  if(frozenTradePlan&&(frozenTradePlan.symbol!==name||String(frozenTradePlan.interval)!==String(interval))){
    frozenTradePlan=null;frozenReport=null;chartLevelOrigin=null;autoPin=false;dismissedConfirmation='';
  }
  const gestureMarket=name+'|'+interval;
  if(chartGestureMarket!==gestureMarket){
    if(typeof chartDrag!=='undefined'&&chartDrag)endChartDrag({pointerId:chartDrag.id});
    chartRightSlots=0;manualPriceRange=null;chartGestureMarket=gestureMarket;
  }
  loadedInterval = interval;
  chartBroker = '';
  const key = archiveKey();
  const archiveRead = restoreArchive(key);
  if(!retained){comparisonBars=[];comparisonSource='';comparisonScope='';}
  comparisonState = 'loading';
  customPair?.controller?.abort();customPair=null;
  view = 'bars';
  releaseScreenshot();
  bars = retained ?? [];
  if(!retained) marketFetchedAt=null;
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  replayEnd = null;
  chartOffset = 0;
  hovered = null;keyboardCandle=null;
  if (!isChartMarketPeriod(interval)) {
    state = 'archive-only';
    comparisonState = 'error';
    render();
    const local = await archiveRead;
    if (selected === request && upload === chartUpload && key === archiveKey() &&
        view === 'bars' && state === 'archive-only' && local?.length) showBrokerChart(local, archiveBroker(), interval);
    return;
  }
  state = 'loading';
  if(!verifiedTabBars)render();
  const {signal} = marketRequest;
  void updateDefaultComparison(interval,selected,signal);
  try {
    const requestStartedAt=Date.now();
    const result = verifiedTabBars??await withinRequestBudget([signal],12000,active=>fetchBars(symbol,interval,active));
    if (selected !== request) return;
    const revision = retained ? compareFeedRevision(retained,result.series) : 'new';
    if(retained&&source!==result.source)throw Error('Market response identity mismatch');
    if(retained&&revision==='older')throw Error('Older feed');
    if (revision!=='unchanged') {
      bars = retained ? mergeFeedCandles(retained,result.series) : result.series;
      marketRevision++;
      log('Closed candles received from ' + result.source, result.source + ' kapanmış mumları alındı');
    }
    source = result.source;
    marketFetchedAt=Date.now()/1000;
    void rememberPositionHistory(name,source,interval,result.series,{requestStartedAt});
    refreshFailures=0;
    refreshDue=Date.now()+60000;
    state = 'ready';
  } catch(error) {
    if (selected !== request) return;
    feedIssue=scanFailureReason(signal.aborted?signal.reason:error);
    feedWarning = Boolean(retained);
    state = retained ? 'ready' : 'error';
    refreshDue=Date.now()+retryDelay(++refreshFailures);
    if(!retry)log('Market feed unavailable', 'Piyasa verisine ulaşılamadı');
  }
  render();
  if (state === 'ready') trace();
}

function canFollow() {
  return view === 'bars' && state === 'ready' && bars.length && source !== 'CSV' && replayEnd === null && chartOffset === 0;
}

function canRetryMarket() {
  return view==='bars' && state==='error' && isChartMarketPeriod(loadedInterval) &&
    !document.hidden && navigator.onLine!==false && uploadState!=='reading';
}

const liveViewScope=()=>autoFollow&&canFollow()&&isLiveInterval(loadedInterval);
const liveViewActive=()=>liveViewScope()&&!document.hidden&&navigator.onLine!==false&&liveState.key===liveScopeKey();
function currentOpenCandle() {
  if(!liveViewActive()||source==='biquote'&&visibleBiquoteMarketStatus(liveState)?.kind==='closed'&&!currentLiveQuote())return null;
  return visibleOpenCandle(liveState,bars.at(-1),loadedInterval);
}
function currentLiveQuote() {
  return source==='biquote'&&liveViewActive()?visibleLiveQuote(liveState):null;
}
function liveScopeKey() { return [request,currentSymbol()[0],loadedInterval,source].join('|'); }

let priceAlarmPanel=null, chartQuickTools;
function refreshChartQuickTools(){chartQuickTools?.refresh();}
function syncPriceAlarm({closed=false}={}){
  priceAlarmPanel??=mountPriceAlertPanel(byId('chart-context'),{phrase,format:priceText,formatTime:at=>timeLabel(at/1000)});
  const supported=view==='bars'&&['biquote','Kraken'].includes(source)&&isLiveInterval(loadedInterval);
  const ready=supported&&liveViewScope()&&!feedWarning&&!document.hidden&&navigator.onLine!==false&&
    liveCandidateContext().kind==='ready';
  const symbol=currentSymbol()[0],interval=loadedInterval,key=liveScopeKey(),span=Number(interval)*60;
  const last=bars.at(-1),prior=bars.at(-2);
  const reading=ready&&last?{key,symbol,source,interval,basis:'provider-close',kind:'closed',
    price:last[4],at:(last[0]+span)*1000,accepted:true,verified:true,discontinuous:!prior||last[0]-prior[0]!==span}:null;
  priceAlarmPanel.update(supported?{key,symbol,source,interval,ready,baseline:reading}:null,{language});
  refreshChartQuickTools();
  if(closed&&reading)priceAlarmPanel.feed(reading);
}
function syncLiveMarketView() {
  syncPriceAlarm();
  const scope=liveViewScope()?{key:liveScopeKey(),symbol:currentSymbol(),interval:loadedInterval}:null;
  liveMarketView?.set(scope,{suspended:document.hidden||navigator.onLine===false});
}

function renderFeedControl() {
  focusWorkspace?.refresh();
  const control = byId('auto-follow');
  control.setAttribute('aria-pressed', String(autoFollow));
  control.textContent = !autoFollow ? phrase('Enable live', 'Canlıyı aç') :
    canFollow() ? phrase('Auto refresh on', 'Otomatik yenileme açık') :
    canRetryMarket() ? phrase('Auto · will retry','Otomatik · yeniden denenecek') : phrase('Auto paused', 'Otomatik yenileme duraklatıldı');
}

// An identical candle window can still change whether it is safe to show live levels.
function repaintClosedFeedState(wasWarning,previousIssue) {
  updateNavigation();
  renderPairView({refreshPeer:false});
  if(wasWarning===feedWarning&&previousIssue===feedIssue)return;
  syncRecentChartPlan();
  refreshFrozenTradePanel();
  renderScenarioComparison();
  draw();
}

function probeLiveClosedBoundary() {
  if (refreshBusy || refreshFailures || feedWarning) return;
  const forming = currentOpenCandle();
  if (!forming || forming[0] <= bars.at(-1)[0] + Number(loadedInterval) * 60) return;
  const identity = liveState.key + '|' + forming[0];
  if (identity === liveBoundaryProbe) return;
  liveBoundaryProbe = identity;
  refreshDue = 0;
  void followCandles();
}

async function followCandles() {
  if (!autoFollow || refreshBusy || document.hidden || navigator.onLine===false || Date.now() < refreshDue) return;
  if(canRetryMarket()) { await loadMarket({remember:false,retry:true}); return; }
  if(!canFollow())return;
  refreshBusy = true;
  const connectionRequest=new AbortController();
  refreshConnectionRequest=connectionRequest;
  const selected = request;
  const interval = loadedInterval;
  const {signal} = marketRequest;
  const wasWarning=feedWarning, previousIssue=feedIssue;
  try {
    const requestStartedAt=Date.now();
    const instrument=currentSymbol();
    const result=await withinRequestBudget([signal,connectionRequest.signal],10000,active=>fetchBars(instrument,interval,active));
    if (connectionRequest.signal.aborted || navigator.onLine===false || selected !== request || !canFollow() || !autoFollow) return;
    const revision=compareFeedRevision(bars,result.series);
    if(result.source!==source || revision==='older') {
      refreshDue=Date.now()+60000;
      feedWarning=true;
      feedIssue=result.source!==source?'wrong-source':'older';
      repaintClosedFeedState(wasWarning,previousIssue);
      return;
    }
    feedWarning=false;
    feedIssue=null;
    refreshFailures = 0;
    refreshDue = Date.now() + 60000;
    marketFetchedAt=Date.now()/1000;
    if(revision==='unchanged'){
      repaintClosedFeedState(wasWarning,previousIssue);
      // The peer can catch up independently of an unchanged main feed.
      const peerTime=comparisonBars.at(-1)?.[0];
      if(byId('pair-compare').open){
        if(pairChoice){
          renderPairView({catchUpTo:bars.at(-1)[0]});
        }else if(comparisonState!=='loading'&&Date.now()-comparisonLastStarted>=60000&&
          (comparisonState==='error'||!Number.isFinite(peerTime)||peerTime<bars.at(-1)[0])){
          void updateDefaultComparison(interval,selected,signal);
        }
      }
      return;
    }
    bars = mergeFeedCandles(bars,result.series);
    syncPriceAlarm({closed:true});
    marketRevision++;
    // Capture accepted revisions in the active source and instrument scope.
    void rememberPositionHistory(currentSymbol()[0],result.source,interval,result.series,{requestStartedAt});
    if(hovered?.time===undefined)hovered = null;
    resetTrace();
    if (revision==='revised') log('Provider corrected closed candles','Sağlayıcı kapanmış mumları düzeltti');
    else log('New closed candles received', 'Yeni kapanmış mumlar alındı');
    render();
    void updateDefaultComparison(interval,selected,signal);
  } catch(error) {
    if (connectionRequest.signal.aborted || navigator.onLine===false || selected !== request || !canFollow() || !autoFollow) return;
    feedIssue=scanFailureReason(signal.aborted?signal.reason:error);
    refreshFailures++;
    refreshDue = Date.now() + Math.min(600000, 60000 * 2 ** Math.min(4, refreshFailures));
    feedWarning = true;
    if(!wasWarning||previousIssue!==feedIssue)repaintClosedFeedState(wasWarning,previousIssue);
    if(!wasWarning)log('Feed paused briefly; keeping the last closed candles', 'Veri akışı kısa süreli durdu; son kapanmış mumlar korunuyor');
  } finally {
    refreshBusy = false;
    if(refreshConnectionRequest===connectionRequest)refreshConnectionRequest=null;
    // The online event may have fired while the old read was unwinding.
    if(connectionRequest.signal.aborted&&selected===request&&navigator.onLine!==false&&feedWarning)void followCandles();
    // A new open candle may have arrived during this read. Only use it
    // to recheck closed data, and only once for the current boundary.
    else if(selected===request&&!connectionRequest.signal.aborted)probeLiveClosedBoundary();
  }
}

byId('auto-follow').addEventListener('click', () => {
  autoFollow = !autoFollow;
  try { localStorage.setItem('adam-follow-candles', autoFollow ? 'on' : 'off'); } catch {}
  renderFeedControl();
  syncLiveMarketView();
  renderQuoteReadiness();
  renderPairView({refreshPeer:false});
  refreshFrozenTradePanel();
  renderMarketBrief(analysis);
  renderChartScenarioPlan(analysis);
  renderScenarioComparison();
  draw();
  if (autoFollow) followCandles();
});
setInterval(() => {
  syncLiveMarketView();
  if (!document.hidden && view === 'bars') {
    const hadLevels=Boolean(byId('market-brief')?.nextElementSibling?.querySelector('[data-kind="technical"],[data-kind="supported"]'));
    const previous=displayedChartLevels(frozenTradePlan);
    refreshFrozenTradePanel();
    const current=displayedChartLevels(frozenTradePlan);
    const hasLevels=Boolean(eligibleFrozenLevels(frozenTradePlan));
    const changed=previous.reason!==current.reason||previous.trial!==current.trial||
      previous.trigger!==current.trigger||['entry','stop','target'].some(k=>previous.levels?.[k]!==current.levels?.[k]);
    const levelsChanged=hadLevels!==hasLevels||changed;
    // Freshness can expire without a new bar or a pinned plan.
    if(levelsChanged||lastComparisonScope!==scenarioReportScope())renderScenarioComparison();
    if(levelsChanged)draw();
    renderQuoteReadiness();
    renderMarketBrief(analysis);
    renderChartScenarioPlan(analysis);
    renderPairView({refreshPeer:false});
    if((liveState.kind==='ready'&&!currentOpenCandle())||(liveState.quote&&!currentLiveQuote()))draw();
  }
  followCandles();
}, 15000);

function fillSymbols() {
  byId('symbols').replaceChildren(...markets[groupIndex].symbols.map(([symbol, , , , aliases], index) =>
    new Option(aliases ? symbol + ' · ' + aliases[language] : symbol, index)));
  byId('symbols').value = String(symbolIndex);
}

function selectInstrument(instrument) {
  groupIndex = instrument.group;
  symbolIndex = instrument.symbol;
  byId('market-search').value = '';
  loadMarket();
  refreshLabels();
}

function adamStudyScope(){
  if(view!=='bars'||state!=='ready'||replayEnd!==null||!loadedInterval||!['Kraken','biquote'].includes(source))return null;
  return {symbol:currentSymbol()[0],interval:String(loadedInterval),source};
}
function runAdamReadOnlyStudy(query){
  if(!query.study){
    replyAdam(phrase('I kept the chart unchanged. Ask for the last FVG, BOS or CHoCH without drawing.',
      'Grafiği değiştirmedim. Çizmeden son FVG, BOS veya CHoCH’u sorabilirsin.'));return;
  }
  const interval=String(loadedInterval),cadence=Number(interval)*60;
  const data=revealed().slice(0,Math.max(0,visibleCandleEnd()));
  if(view!=='bars'||state!=='ready'||!source||!data.length||!Number.isSafeInteger(cadence)||cadence<=0||
     pairWorkspace?.isOpen()||String(byId('lens')?.value)!==interval){
    replyAdam(phrase('I cannot verify the loaded candles in this view. Nothing drawn.',
      'Bu görünümde yüklü mumları doğrulayamıyorum. Bir şey çizmedim.'));return;
  }
  const mark=pickAdamStudyMark(filterAdamBreakMarks(analysis?.marks,query.breakFilter),query.study,data);
  const fvg=query.study==='fvg';
  const evidence=mark&&(fvg?describeFvgEvidence(mark,data,cadence):describeBreakEvidence(mark,data,cadence));
  const at=evidence&&(fvg?data[mark[3]+2]?.[0]+cadence:evidence.closedAt);
  if(!evidence||!Number.isFinite(at)||at>Date.now()/1000){
    replyAdam(phrase('No confirmed mark in the loaded closed candles. Nothing drawn.',
      'Yüklü kapanmış mumlarda eşleşen işareti doğrulayamadım. Bir şey çizmedim.'));return;
  }
  const level=fvg?priceText(mark[4])+' – '+priceText(mark[1]):priceText(evidence.level);
  const label=fvg?'FVG':evidence.kind;
  const direction=evidence.side==='up'?phrase('up','yukarı'):phrase('down','aşağı');
  replyAdam(label+' · '+level+' · '+direction+' · '+phrase('Candle close: ','Mum kapanışı: ')+timeLabel(at),
    [currentSymbol()[0],interval+phrase('m',' dk'),source,phrase('No drawing added.','Grafiğe çizim eklenmedi.')].join(' · '));
}
function currentAdamChartDrawingProof(data,mark,confirmed){
  const last=data[visibleCandleEnd()-1],span=Number(loadedInterval)*60;
  if(view!=='bars'||state!=='ready'||replayEnd!==null||!['Kraken','biquote'].includes(source)||
     !Number.isFinite(span)||span<=0||!Number.isFinite(last?.[0])||last[0]+span>Date.now()/1000||
     String(byId('lens').value)!==String(loadedInterval)||pairWorkspace?.isOpen())return null;
  const scope=JSON.stringify([request,marketRevision,currentSymbol()[0],String(loadedInterval),source,chartBroker,chartOffset]);
  return adamChartDrawingProof({scope,last,mark,confirmed});
}
function runAdamReferencedStudyDrawing(input,compatibleScope){
  if(!refersToAdamChartTopic(input)||!explicitAdamChartDrawing(input))return false;
  const before=chartQuestion,data=revealed(),cadence=Number(loadedInterval)*60;
  const mark=compatibleScope&&before?.studyReference?activeAdamStudyMark(data):null;
  const evidence=mark&&(before.study==='fvg'?describeFvgEvidence(mark,data,cadence):describeBreakEvidence(mark,data,cadence));
  if(!before?.studyReference||currentAdamChartDrawingProof(data,mark,Boolean(evidence))!==before.studyReference){
    replyAdam(phrase('I can’t verify the previous mark on this chart. Ask for FVG or BOS by name. Nothing drawn.',
      'Önceki işareti bu grafikte doğrulayamadım. FVG ya da BOS’u adıyla iste. Bir şey çizmedim.'));
    return true;
  }
  chartQuestion={...before,studyDrawing:'requested',verifiedStudyOnly:true};
  renderChartAnswer();return true;
}
function activeAdamStudyMark(data=revealed()){
  const q=chartQuestion;
  if(!q?.study||q.name!==currentSymbol()[0]||String(q.interval)!==String(loadedInterval)||
     (q.pinnedSource!==undefined&&q.pinnedSource!==source)||view!=='bars'||state!=='ready')return null;
  if(q.studyDrawing==='drawn'&&q.drawnStudyIdentity===guidedIdentity())return q.drawnStudyMark;
  if(q.study==='fvg'&&q.focusedFvg){
    const pin=q.focusedFvg,cadence=Number(loadedInterval)*60;
    const index=data.findIndex(bar=>bar?.[0]===pin.first);
    return recheckAdamFvgFollowup(pin,adamFvgFollowupScope(data),data,cadence)?
      ['fvg',pin.upper,'FVG',index,pin.lower]:null;
  }
  return pickAdamStudyMark(filterAdamBreakMarks(analysis?.marks,q.breakFilter),q.study,data);
}
function adamReviewIdentity(data,info,costs){
  if(view!=='bars'||state!=='ready'||!loadedInterval||!source||!info?.direction||!data?.length)return null;
  return JSON.stringify([currentSymbol()[0],String(loadedInterval),source,source==='CSV'?chartBroker:'',
    replayEnd,data.length,data[0]?.[0],data.at(-1),info.direction,info.mode,costs]);
}
function currentAdamReview(){
  const scope=adamReviewIdentity(revealed(),analysis,historicalSettings());
  return scope&&adamReviewSnapshot?.scope===scope?adamReviewSnapshot:null;
}
function currentAdamResearchPair(request){
  if(view!=='bars'||state!=='ready')return {kind:'unavailable'};
  const job=prepareResearch(revealed());
  return prepareAdamResearchPair(request,{key:job.key,ready:job.valid,primary:job.settings.mode,researchBusy});
}
function applyAdamResearchPair(expected){
  const request=expected.request;
  if(!sameResearchPreview(expected.plan,currentAdamResearchPair(request))){
    chartQuestion={researchCompare:'changed'};renderChartAnswer();return;
  }
  openAdamResearchPanel();
  const selection=researchControls?.pair.select;
  if(!sameResearchPreview(expected.plan,currentAdamResearchPair(request))||!selection||selection.disabled||
     ![...selection.options].some(option=>option.value===expected.plan.secondary)){
    chartQuestion={researchCompare:'changed'};renderChartAnswer();return;
  }
  selection.value=expected.plan.secondary;
  selection.dispatchEvent(new Event('change',{bubbles:true}));
  focusResearchControl(selection);
  chartQuestion={researchCompare:'prepared'};renderChartAnswer();
}
function currentAdamImageReading(){
  const active=view==='image'&&Boolean(imageUrl);
  const busy=uploadState==='reading'||(active&&scanPending);
  const counts=active&&!busy&&!scanError?screenshotTraceCounts(imageCandles):{};
  const scale=active&&!busy&&!scanError?effectivePriceScale():null;
  const selectedSymbol=active?byId('image-match-symbol')?.value:'';
  const selectedPeriod=active?byId('image-match-interval')?.value:'';
  const identity=active&&!busy&&!scanError?{
    ...imageIdentityScope(screenshotMarket,selectedSymbol,selectedPeriod),
    ...imageIdentityEvidence(screenshotMarket,selectedSymbol,selectedPeriod)
  }:null;
  const facts=readAdamImageReading({active,busy,failed:scanError,...counts,structure:Boolean(imageStructure),cropped:Boolean(focusArea),identity,
    scale:scale&&scale!==automaticAxis?'manual':axisState==='reading'?'checking':scale?'auto':'none'});
  return {image:active?imageUrl:null,key:JSON.stringify(facts),facts};
}

function currentAdamImageMarketTarget(){
  const current=currentAdamImageReading(),choice=selectedImageMarket();
  const eligible=choice?{symbol:choice.instrument.name,interval:String(choice.interval)}:null;
  return {...current,result:describeAdamImageMarketTarget(current.facts,eligible)};
}
function openAdamImageMarketReview(q){
  if(chartQuestion?.imageMarket!==q||q.changed||!chartReadingDock?.isOpen())return;
  const current=currentAdamImageMarketTarget(),target=q.result.target;
  if(!target||current.image!==q.image||current.key!==q.key||
      !['confirm','selected'].includes(current.result.kind)||
      JSON.stringify(target)!==JSON.stringify(current.result.target)){
    q.changed=true;renderChartAnswer();return;
  }
  const choice=selectedImageMarket();
  if(!choice||choice.instrument.name!==target.symbol||String(choice.interval)!==target.interval){
    q.changed=true;renderChartAnswer();return;
  }
  const lens=byId('lens'),previous=lens.value;
  lens.value=target.interval;
  if(lens.value!==target.interval){
    lens.value=previous;q.changed=true;renderChartAnswer();return;
  }
  chartQuestion={name:target.symbol,interval:target.interval,intent:'levels',plot:q.plot,
    focusWhenReady:q.plot,imageMarketOrigin:true};
  selectInstrument(choice.instrument);
}
function currentAdamResearchPreflight(){
  const job=prepareResearch(revealed(),{syncControls:false});
  const otherMode=optionalWorkshopMode(researchControls?.pair.select.value,job.settings.mode);
  const facts=readAdamResearchPreflight(job,{busy:researchBusy,otherMode});
  return {facts,key:JSON.stringify([job.key,facts]),dataset:job.dataset,
    owner:JSON.stringify([chartTabOwner(),source,chartBroker,chartOffset,pairWorkspace?.isOpen()??false])};
}
async function runAdamWorkshop(command,original){
  const current=currentAdamResearchPreflight();
  const say=(en,tr,kind='notice')=>{
    chartQuestion={workshopRun:{text:phrase(en,tr),kind}};
    renderChartAnswer();return chartQuestion;
  };
  if(command==='prepare'){
    chartQuestion={researchPreflight:{...current,original}};
    renderChartAnswer();return;
  }
  const prior=chartQuestion?.researchPreflight;
  const gate=adamWorkshopRunGate(prior,current,Date.now());
  if(gate!=='ready'||pairWorkspace?.isOpen()||!chartReadingDock?.isOpen()||
      view!=='bars'||state!=='ready'||!source||
      String(byId('lens').value)!==String(loadedInterval)){
    say(gate==='busy'?'A historical test is already running.':'No usable matching preview. Ask for a new test preview.',
      gate==='busy'?'Zaten bir geçmiş test çalışıyor.':'Bu grafik için güncel test önizlemesi yok. Yeniden “Geçmiş testi başlat” yaz.');return;
  }
  const controller=new AbortController();
  const turn=say('Running the verified historical simulation…','Doğrulanan geçmiş test çalışıyor…','working');
  turn.dialogueJob=controller;
  const result=await runResearchFromChart(null,{preview:prior,controller});
  if(chartQuestion!==turn||controller.signal.aborted)return;
  const now=currentAdamResearchPreflight();
  const report=result?.record?.report;
  if(result?.kind!=='ready'||result.record!==researchSaved||!report||
     now.owner!==prior.owner||now.key!==prior.key||now.dataset!==prior.dataset||!chartReadingDock?.isOpen()||
     report.source?.symbol!==prior.facts.symbol||String(report.source.intervalMinutes)!==prior.facts.interval||
     report.source.provider!==prior.facts.source||report.input?.candles!==prior.facts.candles||
     report.settings?.mode!==prior.facts.mode){
    say(result?.kind==='changed'?'The test inputs changed before running. No test started.':
      'Could not verify the result in this chat. Check the Workshop before retrying.',
      result?.kind==='changed'?'Test girdileri değişti. Test başlamadı.':
      'Sonuç bu sohbette doğrulanamadı. Tekrar denemeden önce Atölye’yi kontrol et.');return;
  }
  const evidence=formatWorkshopEvidence(report,language?'tr-TR':'en-GB');
  const label=[prior.facts.symbol,prior.facts.interval+phrase('m',' dk'),
    prior.facts.source==='CSV archive'?phrase('Local CSV archive','Yerel CSV arşivi'):prior.facts.source].join(' · ');
  const methods=[prior.facts.mode,prior.facts.otherMode].filter(Boolean).map(setupName).join(' / ');
  const lines=[label,phrase('Method: ','Yöntem: ')+methods,
    evidence?.headline??phrase('No verified resolved outcome was available.','Doğrulanmış sonuçlanan örnek yok.'),
    evidence?.compact?phrase('Resolved setups: ','Sonuçlanan örnek: ')+evidence.compact.sampleCount:null,
    evidence?.compact?phrase('Average after costs: ','Maliyet sonrası ortalama: ')+evidence.compact.afterCosts:null,
    result.record.comparison?phrase('Both methods ran. Ask “Comparison summary”.',
      'İki yöntem de çalıştı. “Karşılaştırma özeti” diye sor.'):null,
    phrase('Historical simulation only; no order was placed.','Bu bir geçmiş simülasyonu; emir açılmadı.')].filter(Boolean);
  const summary=lines.join('\n');
  say(summary,summary,'ready');
}
function currentAdamComparisonReport(){
  if(view!=='bars'||state!=='ready'||researchBusy||researchCancelled||researchError||
     researchSaved?.imported||!researchSaved?.comparison)return null;
  const job=prepareResearch(revealed());
  const second=optionalWorkshopMode(researchControls?.pair.select.value,job.settings.mode);
  if(!job.valid||researchSaved.key!==job.key||researchSaved.dataset!==job.dataset||!second||researchSaved.secondMode!==second)return null;
  const report=researchSaved.comparison,rows=compareSummaryRows(report);
  if(!rows||rows.first.mode!==job.settings.mode||rows.second.mode!==second)return null;
  return {report,rows,settings:job.settings};
}
function currentAdamBreakInventory(request){
  const end=visibleCandleEnd(),interval=String(loadedInterval),symbol=currentSymbol()[0];
  const display=chartReadinessEvidence({last:bars[end-1]?.[0],minutes:Number(interval),showSource:true});
  const scope=JSON.stringify([symbol,interval,source,view,state,replayEnd,chartOffset,display.kind]);
  const result=view==='bars'&&state==='ready'&&analysis&&['Kraken','biquote'].includes(source)&&display.lastClosed!==null?
    verifiedAdamBreakInventory(analysis.marks,bars,{end,cadence:Number(interval)*60,now:Date.now()/1000,request}):null;
  return {request,scope,symbol,interval,source,replay:replayEnd!==null,headline:display.headline,result};
}
function currentFvgList(request) {
  if(!request||view!=='bars'||state!=='ready'||!analysis||source==='CSV')return null;
  const data=revealed(),interval=String(loadedInterval);
  return {scope:{symbol:currentSymbol()[0],interval,feed:source,replay:replayEnd,lastOpen:data.at(-1)?.[0]},
    rows:verifiedFvgInventory(analysis.marks,data,Number(interval)*60,request)};
}
function adamFvgFollowupScope(data){
  const last=data.at(-1)?.[0],interval=String(loadedInterval),cadence=Number(interval)*60;
  if(view!=='bars'||state!=='ready'||chartOffset!==0||!['Kraken','biquote'].includes(source)||
    !Number.isSafeInteger(last)||!Number.isSafeInteger(cadence)||cadence<=0||last+cadence>Date.now()/1000)return null;
  return JSON.stringify([currentSymbol()[0],interval,source,replayEnd,chartOffset]);
}
function focusedBreakProofScope(openAt){
  const end=visibleCandleEnd(),last=bars[end-1]?.[0],interval=String(loadedInterval);
  const display=chartReadinessEvidence({last,minutes:Number(interval),showSource:true});
  return view==='bars'&&state==='ready'&&['Kraken','biquote'].includes(source)&&display.lastClosed!==null&&
    Number.isSafeInteger(openAt)?
    JSON.stringify([currentSymbol()[0],interval,source,display.kind,replayEnd,chartOffset,last,openAt]):null;
}
function currentFocusedBreakProof(proof){
  if(!proof)return null;
  const scope=focusedBreakProofScope(proof.openAt);
  if(!scope||scope!==proof.scope)return null;
  const cadence=Number(loadedInterval)*60,end=visibleCandleEnd();
  const index=bars.findIndex((bar,i)=>i<end&&bar?.[0]===proof.openAt);
  if(index<0||proof.openAt+cadence>Date.now()/1000)return null;
  const matches=(analysis?.marks??[]).filter(mark=>mark?.[0]==='breaks'&&mark[5]===index)
    .map(mark=>describeBreakEvidence(mark,bars,cadence));
  return recheckAdamFocusedBreak(proof,scope,matches);
}
function focusAdamBreakCandle(expected){
  if(chartQuestion?.breakPick!==expected||!chartReadingDock?.isOpen())return;
  const item=currentPinnedAdamBreak(expected.pin,currentAdamBreakInventory(expected.request)),end=visibleCandleEnd();
  const cadence=Number(loadedInterval)*60;
  const at=item?bars.findIndex((bar,index)=>index<end&&bar?.[0]+cadence===item.closedAt):-1;
  if(at<0){chartQuestion={breakFocus:'changed'};renderChartAnswer();return;}
  const length=replayEnd??bars.length;
  chartOffset=Math.max(0,Math.min(maximumOffset(),length-at-1-Math.floor(chartWindow()/2)));
  hovered=null;keyboardCandle=bars[at][0];
  chartQuestion={breakFocus:'focused'};
  chartReadingDock.showChart();draw();
  if(document.activeElement!==chart||keyboardCandle!==bars[at][0])chartQuestion={breakFocus:'unavailable'};
  else{
    const openAt=bars[at][0],scope=focusedBreakProofScope(openAt);
    if(scope)chartQuestion.focusedBreakProof={scope,openAt,key:expected.pin.key};
  }
  renderChartAnswer();
}
function focusAdamFvgCandle(expected){
  if(chartQuestion?.fvgPick!==expected||!chartReadingDock?.isOpen())return;
  const item=currentPinnedFvgRow(expected.pin,currentFvgList(expected.request));
  const visible=revealed();
  const at=item?visible.findIndex(bar=>bar?.[0]+Number(loadedInterval)*60===item.closedAt):-1;
  if(at<0){
    chartQuestion={fvgFocus:'changed'};renderChartAnswer();return;
  }
  chartOffset=Math.max(0,Math.min(maximumOffset(),visible.length-at-1-Math.floor(chartWindow()/2)));
  hovered=null;keyboardCandle=visible[at][0];
  chartQuestion={fvgFocus:'focused'};
  chartReadingDock.showChart();draw();
  if(document.activeElement!==chart||keyboardCandle!==visible[at][0])chartQuestion={fvgFocus:'unavailable'};
  renderChartAnswer();
}
function pinAdamListedFvgContact(list,index){
  if(!list?.request||list.owner!==chartTabOwner()||list.broker!==chartBroker||pairWorkspace?.isOpen())return null;
  const data=revealed(),cadence=Number(loadedInterval)*60,scope=adamFvgFollowupScope(data);
  if(!scope)return null;
  const selected=pinFvgRow(list.snapshot,index);
  const row=currentPinnedFvgRow(selected,currentFvgList(list.request));
  if(!row)return null;
  const matches=analysis.marks.filter(mark=>mark?.[0]==='fvg'&&
    mark[1]===row.upper&&mark[4]===row.lower&&data[mark[3]+2]?.[0]+cadence===row.closedAt);
  if(matches.length!==1)return null;
  return pinAdamFvgFollowup(scope,matches[0],data,cadence);
}
function adamFvgContactCandle(evidence,data,cadence){
  const closedAt=evidence?.firstTouch?.closedAt;
  if(!Number.isSafeInteger(closedAt))return null;
  const at=closedAt-cadence;
  const row=data.find(bar=>bar?.[0]===at);
  return row?{at,key:JSON.stringify(row.slice(0,5))}:null;
}
function focusAdamFvgFollowup(q,expectedContact=null){
  if(chartQuestion?.fvgFollowup!==q||q.focusInvalidated||!chartReadingDock?.isOpen())return;
  const data=revealed(),cadence=Number(loadedInterval)*60;
  const evidence=recheckAdamFvgFollowup(q.pin,adamFvgFollowupScope(data),data,cadence,{timeline:Boolean(expectedContact)});
  const contact=expectedContact?adamFvgContactCandle(evidence,data,cadence):null;
  const openAt=expectedContact?(contact?.key===expectedContact.key?contact.at:null):q.pin.third;
  const at=evidence&&openAt!==null?data.findIndex(bar=>bar?.[0]===openAt):-1;
  if(at<0){q.focusInvalidated=true;renderChartAnswer();return;}
  const old={offset:chartOffset,hovered,keyboardCandle};
  chartOffset=Math.min(maximumOffset(),Math.max(0,data.length-chartWindow()-at));
  hovered=null;keyboardCandle=openAt;
  chartQuestion={fvgFocus:expectedContact?'contact':'focused'};
  chartReadingDock.showChart();draw();
  const end=data.length-chartOffset;
  if(document.activeElement!==chart||keyboardCandle!==openAt||at<Math.max(0,end-chartWindow())||at>=end){
    chartOffset=old.offset;hovered=old.hovered;keyboardCandle=old.keyboardCandle;
    chartQuestion={fvgFocus:'unavailable'};draw();
  }
  renderChartAnswer();
}
function currentAdamStatEvidence(q) {
  if(!q?.measure)return null;
  const current=chartReadinessEvidence({last:bars[visibleCandleEnd()-1]?.[0],minutes:Number(loadedInterval),showSource:true});
  if(q.marketKind!==current.kind||q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||
    q.feed!==source||q.replay!==replayEnd||q.offset!==chartOffset||q.view!==view||q.data!==bars)return null;
  return formatAdamStatEvidence(q,{phrase,time:timeLabel});
}
function reportSaveNotice(status) {
  const labels={
    saved:phrase('Report saved on this device.','Rapor bu cihazda saklandı.'),
    exists:phrase('That report is already saved here.','Bu rapor zaten cihazda kayıtlı.'),
    full:phrase('The local report list is full. Remove a report first.','Yerel rapor listesi dolu. Önce bir rapor kaldır.'),
    changed:phrase('The measured sample changed. No report was saved.','Ölçülen örneklem değişti. Rapor saklanmadı.'),
    invalid:phrase('This sample could not be saved as a report.','Bu örneklem rapor olarak saklanamadı.'),
    unavailable:phrase('Browser storage unavailable. The report was not saved.','Tarayıcı depolaması kullanılamıyor. Rapor saklanmadı.'),
  };
  return labels[status]??'';
}
function reportEvidenceFor(q) {
  if(!q.measureKind)return q;
  return {...q,kind:q.measureKind,marketKind:q.kind};
}
function offerAdamStatSave(q,slot) {
  const dock=chartReadingDock;
  if(!dock)return;
  if(['saved','exists','changed'].includes(q.saveResult)||!currentAdamStatEvidence(reportEvidenceFor(q))){
    dock.showResearchAction(null);return;
  }
  dock.showResearchAction(()=>{
    if(chartQuestion?.[slot]!==q||!dock.isOpen())return;
    const memo=reportEvidenceFor(q);
    q.saveResult=currentAdamStatEvidence(memo)?adamStatReports.save({...memo,source:memo.feed}).kind:'changed';
    dock.refreshReports();
    renderChartAnswer();
  },q.original,phrase('Save report on this device','Raporu bu cihazda sakla'));
}
function adamIndicatorDialogueOwner(){
  return JSON.stringify([chartTabOwner(),adamLayerScope(),chartBroker,layerSnapshot(),Boolean(pairWorkspace?.isOpen())]);
}
function answerIndicatorDialogue(intent){
  const current=chartQuestion?.indicatorDialogue,owner=adamIndicatorDialogueOwner();
  const ready=view==='bars'&&state==='ready'&&bars.length&&source&&!pairWorkspace?.isOpen()&&
    String(byId('lens')?.value)===String(loadedInterval);
  if(intent.kind==='choose'&&current?.selection)intent=current.selection;
  if(intent.kind==='select'){
    if(current&&current.owner!==owner){
      replyAdam(phrase('The chart changed. Name the indicator again for this chart.',
        'Grafik değişti. Bu grafiğe eklemek istediğin göstergeyi yeniden yaz.'));return;
    }
    if(!ready||spotlight){replyAdam(phrase('Open a ready single candle chart without layer focus.',
      'Önce katman odağı kapalı, verisi hazır bir tekli mum grafiği aç.'));return;}
    if(intent.id&&objectTreeLayers.has(objectTreeScope(),intent.id)){
      replyAdam(phrase('This layer is hidden in the object tree. Unhide it there first.',
        'Bu gösterge nesne ağacında gizli. Önce oradan görünür yap.'));return;
    }
    const custom=layerSnapshot().custom;
    if(intent.spec&&custom&&(custom.type!==intent.spec.type||String(custom.periods)!==String(intent.spec.periods))){
      replyAdam(phrase('A different custom indicator is already configured; I left it intact.',
        'Farklı bir özel gösterge zaten açık. Onu değiştirmedim.'));return;
    }
    const result=changeIndicators(intent.id?{kind:'toggle',id:intent.id,enabled:true}:{kind:'custom',...intent.spec});
    const applied=Boolean(result.changed||result.satisfied),selection=applied?intent:null;
    const details=result.changed?[result.details,phrase('Write “undo” to revert.','Geri almak için “geri al” yaz.')].filter(Boolean).join(' '):result.details;
    chartQuestion={focusWhenReady:applied,indicatorDialogue:{owner:adamIndicatorDialogueOwner(),mode:'result',text:result.text,details,selection}};
    renderChartAnswer();return;
  }
  if(intent.kind==='read-only'){
    chartQuestion={indicatorDialogue:{owner,mode:'result',text:intent.name+phrase(
      ' is available as a reading in chat, not an overlay on this chart.',
      ' değerini sohbette okuyabilirim; bu grafiğe çizgi olarak ekleyemiyorum.')}};
    renderChartAnswer();return;
  }
  if(intent.kind==='period'){
    chartQuestion={indicatorDialogue:{owner,mode:'result',text:intent.name+
      phrase(' · Which period? For example: ',' · Kaç dönem olsun? Örneğin: ')+intent.name+' 20.'}};
    renderChartAnswer();return;
  }
  chartQuestion={indicatorDialogue:{owner,mode:intent.kind}};
  renderChartAnswer();
}
function adamEmaVisibilityText(setup,drawn,{explain=false}={}){
  if(setup.kind==='unavailable')return phrase('I could not verify the EMA settings on this chart.','Bu grafikte EMA ayarını doğrulayamadım.');
  if(setup.kind!=='configured'||setup.type!=='EMA'){
    const none=phrase('No custom EMA is configured on this chart.','Bu grafikte özel EMA ayarlı değil.');
    if(!explain||setup.kind!=='configured')return none;
    const name=(setup.type==='BB'?'Bollinger':setup.type)+' '+setup.periods.join(' / ');
    return none+' '+phrase('The custom indicator is set to ','Ayarlı özel gösterge: ')+name+'.';
  }
  const periods=setup.periods.join(' / ');
  if(drawn)return phrase('Visible EMA: ','Görünür EMA: ')+periods+'.';
  return 'EMA '+periods+(setup.focused?
    phrase(' is configured but hidden by layer focus.',' ayarlı, ancak katman odağı nedeniyle gizli.'):
    phrase(' is configured, but I could not verify a visible line.',' ayarlı, ancak çizginin görünür olduğunu doğrulayamadım.'));
}
function adamFvgVisibilityReply(){
  const {kind}=currentAdamNamedLayerStatus('fvg');
  if(kind==='unavailable')return {text:phrase('I could not verify the FVG layer setting on this chart.',
    'Bu grafikte FVG katmanının durumunu doğrulayamadım.'),blocked:true};
  if(kind==='off')return {text:phrase('The FVG layer is off.','FVG katmanı kapalı.')};
  if(kind==='hidden')return {text:phrase('The FVG layer is on, but hidden in the object tree.',
    'FVG katmanı açık, ancak nesne ağacında gizli.')};
  if(kind==='outside-focus')return {text:phrase('The FVG layer is on, but another layer is in focus.',
    'FVG katmanı açık, ancak başka bir katman odakta olduğu için görünmüyor.')};
  const data=revealed(),list=adamFvgFollowupScope(data)?currentFvgList({count:1,side:null}):null;
  return {text:list?.rows.length?phrase(
    'The FVG layer is on and I verified an FVG in the loaded closed candles. I cannot confirm it is visible on screen.',
    'FVG katmanı açık. Yüklenen kapanmış mumlarda bir FVG doğruladım, ancak ekranda göründüğünü doğrulayamıyorum.'):
    phrase('The FVG layer is on, but I could not verify an FVG mark in the loaded closed candles.',
      'FVG katmanı açık, ancak yüklenen kapanmış mumlarda bir FVG işareti doğrulayamadım.')};
}
function adamIndicatorDialogueReply(q){
  if(q.mode==='result')return {text:q.text,details:q.details};
  const scope=q.owner===adamIndicatorDialogueOwner();
  if(!scope)return {text:phrase('The chart or indicators changed. Ask for the current list again.',
    'Grafik veya göstergeler değişti. Güncel listeyi yeniden sor.'),blocked:true};
  const single=view==='bars'&&state==='ready'&&bars.length&&source&&!pairWorkspace?.isOpen()&&
    String(byId('lens')?.value)===String(loadedInterval);
  const label=id=>phrase(...layerNames[id]);
  const catalog=Object.keys(layerNames).filter(id=>id!=='levels');
  const examples=phrase('Examples: FVG, SMA20, EMA 20.','Örnek: FVG, SMA20, EMA 20.');
  if(q.mode==='catalog')return {text:[phrase('Available indicators: ','Eklenebilen göstergeler: ')+catalog.map(label).join(' · '),
    phrase('Custom: EMA, SMA, Bollinger.','Özel: EMA, SMA, Bollinger.'),indicatorChoiceText(q.mode,0,phrase)].join('\n')};
  if(!single)return {text:phrase('Open a ready single candle chart to check what is on.',
    'Şu an açık olanları görmek için verisi hazır bir tekli mum grafiği aç.'),blocked:true};
  if(q.mode==='fvg-visibility')return adamFvgVisibilityReply();
  if(q.mode==='ema-visibility'){
    const setup=currentAdamCustomSetup();
    const drawn=setup.kind==='configured'&&setup.type==='EMA'&&!setup.focused&&adamCustomIsVisible(setup);
    return {text:adamEmaVisibilityText(setup,drawn,{explain:true}),blocked:setup.kind==='unavailable'};
  }
  const active=[],hidden=[];
  for(const id of catalog){
    const status=currentAdamNamedLayerStatus(id);
    if(status.kind==='on')active.push(status.name);
    if(status.kind==='hidden'||status.kind==='outside-focus')hidden.push(status.name);
  }
  const {custom}=layerSnapshot();
  if(q.mode==='current-ema'){
    const setup=currentAdamCustomSetup();
    const configured=setup.kind==='configured';
    const drawn=configured&&!setup.focused&&adamCustomIsVisible(setup);
    if(configured){
      const name=(setup.type==='BB'?'Bollinger':setup.type)+' '+setup.periods.join(' / ');
      if(setup.focused)hidden.push(name);
      else if(drawn)active.push(name);
    }
    const detail=adamEmaVisibilityText(setup,drawn);
    return {text:[active.length?phrase('Currently on: ','Şu an açık: ')+active.join(' · '):
      phrase('I could not verify an active visible indicator.','Görünür bir açık gösterge doğrulayamadım.'),
      hidden.length?phrase('Enabled but hidden: ','Açık ama gizli: ')+hidden.join(' · '):'',detail].filter(Boolean).join('\n')};
  }
  if(custom){
    const name=(custom.type==='BB'?'Bollinger':custom.type)+' '+custom.periods.join(' / ');
    (spotlight?hidden:active).push(name+(spotlight||adamCustomIsVisible(custom)?'':
      phrase(' (configured, line not verified)',' (ayarlı, çizgi doğrulanmadı)')));
  }
  return {text:[active.length?phrase('Currently on: ','Şu an açık: ')+active.join(' · '):
    phrase('No indicators are enabled on this chart.','Bu grafikte şu an açık gösterge yok.'),
    hidden.length?phrase('Enabled but hidden: ','Açık ama gizli: ')+hidden.join(' · '):'',
    indicatorChoiceText(q.mode,active.length,phrase),q.mode==='choose'?examples:''].filter(Boolean).join('\n')};
}
function adamLayerScope() {
  return JSON.stringify([currentSymbol()[0],String(loadedInterval),source,view,state,replayEnd,chartOffset,spotlight,[...enabled].sort()]);
}
function activeAdamLayerControl(id) {
  const button=[...byId('layers').querySelectorAll('button[data-layer]')].find(node=>node.dataset.layer===id);
  return {button,actual:readLayerState(button),before:enabled.has(id),scope:adamLayerScope(),
    ready:view==='bars'&&state==='ready'&&Boolean(button)&&!button.disabled,spotlight};
}
function currentAdamCustomSetup(){
  const {key,custom}=layerSnapshot(),scope=chartTabOwner();
  if(!key||!bars.length||!source||pairWorkspace?.isOpen()||String(byId('lens')?.value)!==String(loadedInterval))
    return {kind:'unavailable',scope};
  if(!custom)return {kind:'none',scope,key};
  const {type,periods}=custom;
  if(!['EMA','SMA','BB'].includes(type)||!Array.isArray(periods)||![1,2].includes(periods.length)||
     type==='BB'&&periods.length!==1||!periods.every(n=>Number.isInteger(n)&&n>=2&&n<=200)||new Set(periods).size!==periods.length)
    return {kind:'unavailable',scope};
  return {kind:'configured',scope,key,type,periods,focused:Boolean(spotlight)};
}
function currentAdamNamedLayerStatus(id){
  const control=activeAdamLayerControl(id),labels=layerNames[id];
  const owner=JSON.stringify([chartTabOwner(),source,chartBroker]);
  const base={owner,key:control.scope,name:labels?phrase(...labels):id};
  if(pairWorkspace?.isOpen()||!control.ready||!source||!bars.length||String(byId('lens')?.value)!==String(loadedInterval)||
    typeof control.actual!=='boolean'||control.actual!==control.before)return {...base,kind:'unavailable'};
  if(!control.before)return {...base,kind:'off'};
  if(control.spotlight&&control.spotlight!==id)return {...base,kind:'outside-focus'};
  if(objectTreeLayers.has(objectTreeScope(),id))return {...base,kind:'hidden'};
  return {...base,kind:'on'};
}
function applyAdamLayerCommand(expected){
  if(chartQuestion?.layerCommand!==expected||!chartReadingDock?.isOpen())return;
  const control=activeAdamLayerControl(expected.id);
  if(expected.checkAfter)chartReadingDock.showResearchAction(null);
  if((expected.checkAfter&&expected.owner!==chartTabOwner())||!canApplyAdamLayer(expected,control)){
    chartQuestion={layerCommandResult:{kind:'changed'}};renderChartAnswer();return;
  }
  chartQuestion={layerCommandResult:{kind:'applying'}};
  control.button.click();
  const changed=activeAdamLayerControl(expected.id);
  const applied=(!expected.checkAfter||expected.owner===chartTabOwner())&&changed.ready&&
    changed.before===expected.enabled&&changed.actual===expected.enabled;
  if(expected.checkAfter&&applied){
    const status=currentAdamNamedLayerStatus(expected.id);
    chartQuestion={actionReceipt:expected.name+(expected.enabled?phrase(' is on.',' açıldı.'):phrase(' is off.',' kapatıldı.')),
      namedLayerStatus:{id:expected.id,status}};
  }else chartQuestion={layerCommandResult:{kind:applied?'applied':'unknown',name:expected.name,enabled:expected.enabled}};
  renderChartAnswer();
  if(applied){
    if(expected.enabled&&typeof layerSnapshot==='function')lastAdamEdit={snapshot:JSON.stringify(layerSnapshot()),
      action:{kind:'toggle',id:expected.id,enabled:true}};
    suggestLayerUndo();
  }
}
function currentAdamIndicatorReading(request,kind) {
  const end=visibleCandleEnd(),interval=String(loadedInterval),symbol=currentSymbol()[0];
  const display=chartReadinessEvidence({last:bars[end-1]?.[0],minutes:Number(interval),showSource:true});
  const scope=JSON.stringify([symbol,interval,source,chartBroker,view,replayEnd,chartOffset,display.kind]);
  const build=kind==='sma'?adamSmaEvidence:kind==='cross'?adamSmaCrossEvidence:adamRsiAtrEvidence;
  const report=kind==='sma'?formatAdamSmaReading:kind==='cross'?formatAdamSmaCross:formatAdamRsiAtrReading;
  const result=source&&view==='bars'&&state==='ready'?build(bars,request,
    {end,interval,verifiedClosedAt:display.lastClosed,now:Date.now()/1000}):null;
  const feedName=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
  return {request,scope,symbol,interval,headline:[feedName,chartBroker||null,display.headline].filter(Boolean).join(' · '),
    signature:result?.signature??null,rows:report(result,{phrase,price:priceText,time:timeLabel,number:format})};
}
function adamPriceAlarmScope(){
  return {symbol:currentSymbol()[0],interval:String(loadedInterval),source};
}
function currentAdamAlertStatus(){
  const scope=adamPriceAlarmScope();
  const readable=state==='ready'&&view==='bars'&&replayEnd===null&&chartOffset===0&&!document.hidden&&navigator.onLine!==false;
  return {scope,key:JSON.stringify([scope,view,replayEnd,chartOffset]),
    status:priceAlarmPanel?.readStatus(scope,readable)??{kind:'unavailable'},
    reason:alarmPauseReason({online:navigator.onLine,replay:replayEnd!==null,historical:chartOffset!==0,
      hidden:document.hidden,state,warning:feedWarning})};
}
function runAdamAlertRemoval(original){
  const before=currentAdamAlertStatus();
  const noChange=phrase('The chart or alarm changed. Nothing was removed.','Grafik veya alarm değişti. Hiçbir alarm kaldırılmadı.');
  const available=()=>!pairWorkspace?.isOpen()&&state==='ready'&&view==='bars'&&replayEnd===null&&chartOffset===0&&
    String(byId('lens').value)===String(loadedInterval);
  const preview=available()&&before.status.kind==='armed'?priceAlarmPanel?.prepareRemoval(before.scope):null;
  if(!preview){
    replyAdam(phrase('No active price alarm to remove on this chart.','Bu grafikte kaldırabileceğim etkin bir fiyat alarmı yok.'));return;
  }
  const {symbol,interval,source}=before.scope;
  const side=preview.status.direction==='up'?phrase('above','üstü'):phrase('below','altı');
  const mode=preview.status.mode==='touch'?phrase('touch','temas'):phrase('candle close','mum kapanışı');
  const detail=symbol+' · '+interval+phrase(' min',' dk')+' · '+source+' · '+priceText(preview.status.level)+' '+side+' · '+mode;
  replyAdam(phrase('Confirm removal of this price alarm within 90 seconds.','Bu fiyat alarmını kaldırmak için 90 saniye içinde onayla.'),detail);
  const owner=chartQuestion;
  chartReadingDock.showResearchAction(()=>{
    if(chartQuestion!==owner||!chartReadingDock.isOpen())return;
    const current=currentAdamAlertStatus();
    if(!available()||current.key!==before.key||current.status.kind!=='armed'||
       !priceAlarmPanel?.confirmRemoval(current.scope,preview.ticket)){replyAdam(noChange);return;}
    replyAdam(phrase('Price alarm removed. Past alerts were kept.','Fiyat alarmı kaldırıldı. Önceki alarm kayıtları korundu.'),detail);
  },original,phrase('Confirm alarm removal','Alarmı kaldırmayı onayla'));
}
function focusAdamPriceAlertForm(){
  const panel=priceAlarmPanel?.element;
  if(!panel||panel.hidden||!panel.open)return;
  for(let node=panel;node&&node!==byId('chart-panel');node=node.parentElement){
    if(node.tagName==='DETAILS')node.open=true;
  }
  const input=panel.querySelector('input[type=text]');
  input?.focus({preventScroll:true});
  panel.scrollIntoView({block:'nearest',behavior:'instant'});
}
function transferAdamAlertPreview(q){
  if(chartQuestion?.alertPreview!==q||!chartReadingDock?.isOpen())return;
  const c=currentAdamAlertStatus(),result=evaluateAdamAlertDraft(q.request,c.scope,c.status);
  if(q.key!==c.key||result.kind!=='preview'||JSON.stringify(q.result)!==JSON.stringify(result)||
      !priceAlarmPanel?.transferDraft(c.scope,q.formSlot,{...result,asInput:q.request.asInput})){
    chartQuestion={alertTransfer:'unchanged'};
    renderChartAnswer();return;
  }
  chartQuestion={alertTransfer:'transferred'};
  renderChartAnswer();
  chartReadingDock.showChart();
  focusAdamPriceAlertForm();
}
function openAdamMemorySettings(q){
  if(chartQuestion?.scopedMemoryRead!==q||!chartReadingDock?.isOpen())return;
  const scope=adamStudyScope();
  if(!scope||JSON.stringify(q.scope)!==JSON.stringify(scope)||
     JSON.stringify(q.status)!==JSON.stringify(readAdamScopedMemory(scope,adamContext))){
    chartQuestion={memorySettingsResult:'changed'};renderChartAnswer();return;
  }
  const opened=chartReadingDock.showChartMemory();
  chartQuestion={memorySettingsResult:opened?'opened':'unavailable'};
  renderChartAnswer();
}
function renderChartAnswer(decisionInput,{afterDraw=false}={}) {
  const answer = byId('question-answer');
  if(chartReadingDock?.isPreparing?.())return;
  const present=(text,kind='notice',verifyFocus=null,details='')=>{
    const dock=chartReadingDock;
    if(answer.dataset.context!==kind)answer.dataset.context=kind;
    const output=kind==='working'&&dock?.isOpen()?'':chartQuestion?.actionReceipt&&text&&kind!=='working'?
      chartQuestion.actionReceipt+'\n'+text:text;
    if(answer.textContent!==output)answer.textContent=output;
    dock?.showStudies?.(kind==='ready'?chartQuestion?.studies:null);
    dock?.showEvidence?.(details);
    dock?.response?.(kind,kind==='working'?text:undefined);
    if(chartQuestion?.focusWhenReady&&chartQuestion.plot&&afterDraw&&kind!=='working'&&verifyFocus===null)
      chartQuestion.focusWhenReady=false;
    if(kind==='ready'&&chartQuestion?.focusWhenReady&&(!chartQuestion.plot||afterDraw&&verifyFocus)){
      chartQuestion.focusWhenReady=false;
      const settled=chartQuestion;
      queueMicrotask(()=>{
        if(chartQuestion!==settled||!chartReadingDock?.isOpen()||verifyFocus&&!verifyFocus())return;
        chartReadingDock.showChart({protectDraft:true});
        if(settled.plot&&verifyFocus&&verifyFocus())trace({scenarioReplay:true});
      });
    }
  };
  if (!chartQuestion) {
    present('','empty');
    return;
  }
  if(chartQuestion.guidedPending||chartQuestion.matchingLocal)return;
  if(chartQuestion.studyError){present(chartQuestion.workspaceReply,'error');return;}
  if(chartQuestion.comparisonStudy){
    const reply=currentStudyAnswer(chartQuestion.comparisonStudy);
    present(reply.text,reply.details?'ready':'notice',null,reply.details);
    return;
  }
  if(chartQuestion.chartRetry){
    present(phrase('Retrying candles on the same chart…','Aynı grafiğin mumları yeniden yükleniyor…'),'working');return;
  }
  if(chartQuestion.symbolSwitch){
    const plan=chartQuestion.symbolSwitch, current=adamSymbolSwitchContext();
    const result=adamSymbolSwitchReceipt(plan,current);
    if(result==='working'){present(phrase('Loading the selected chart…','Seçilen grafik yükleniyor…'),'working');return;}
    if(result==='changed'){present(phrase('The chart context changed before I could verify the switch.','Geçişi doğrulamadan grafik bağlamı değişti.'));return;}
    if(result!=='ready'){
      const timedOut=state==='error'&&feedIssue==='timeout';
      if(timedOut){present(phrase('Market data did not arrive in time. Try again.','Piyasa verisi zamanında gelmedi. Tekrar dene.'),'timeout');return;}
      present(phrase('I selected '+plan.symbol+', but could not load its candles.',plan.symbol+' seçildi ama mumları yüklenemedi.'),state==='error'?'error':'blocked');return;
    }
    chartReadingDock?.recordVerified?.(phrase('Closed candles verified for the selected symbol.','Seçilen sembolün kapanmış mumları doğrulandı.'));
    const selection=plan.before===plan.symbol&&plan.beforeInterval===plan.interval?phrase('Already open: ','Zaten açık: '):phrase('Switched to ','Grafikte açıldı: ');
    present(selection+plan.symbol+' · '+plan.interval+phrase(' min',' dk')+' · '+current.source+'.',
      'ready',null,plan.beforeInterval===plan.interval?
      phrase('Candles loaded. Timeframe, chart type and indicators were preserved.','Mumlar yüklendi. Zaman dilimi, grafik türü ve indikatörler korundu.'):
      phrase('Candles loaded for the requested timeframe. Chart type and indicators were preserved.',
        'İstenen zaman diliminin mumları yüklendi. Grafik türü ve indikatörler korundu.'));
    return;
  }
  if(chartQuestion.marketCompare){
    const q=chartQuestion.marketCompare;
    if(q.scope!==JSON.stringify([currentSymbol()[0],loadedInterval,source,request,replayEnd,chartOffset])){
      present(phrase('Chart context changed. Ask for a new comparison.','Grafik bağlamı değişti. Karşılaştırmayı yeniden iste.'),'blocked');return;
    }
    const other=getCustomPair(q.instrument,{refresh:false});
    if(other.state==='loading'){
      present(phrase('Checking matching closed candles…','Eşleşen kapanmış mumlar kontrol ediliyor…'),'working');return;
    }
    if(other.state!=='ready'||!other.source){
      present(phrase('I could not load the second market from its source.','İkinci piyasanın verisine ulaşılamadı.'),other.state==='error'?'error':'blocked');return;
    }
    const [left,right]=alignedCandles(chartHistoryPrefix(revealed(),chartOffset),other.series);
    const result=adamComparableReturns(left,right);
    if(!result){present(phrase('At least 12 matching closed candles are needed.','En az 12 eşleşen kapanmış mum gerekli.'),'blocked');return;}
    const pct=value=>new Intl.NumberFormat(language?'tr-TR':'en',{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:2}).format(value/100);
    present(q.active+' '+pct(result.left)+' · '+q.peer+' '+pct(result.right)+'\n'+
      result.count+phrase(' matching closed candles',' eşleşen kapanmış mum')+' · '+loadedInterval+phrase(' min',' dk'),
      'ready',null,[source+' / '+other.source,timeLabel(result.from)+' → '+timeLabel(result.to)].join(' · '));return;
  }
  if(chartQuestion.scanInChat){
    const report=tradeDesk.adamScanSnapshot();
    const summary=chartQuestion.scanStatusScope?formatScanSymbolCoverage(chartQuestion.scanStatusScope,report,phrase):
      chartQuestion.scanInChat==='coverage'?formatAdamScanCoverage(report,phrase):
      formatAdamScanSnapshot(report,{phrase,price:priceText});
    present(summary,report.coverage.checked?'ready':'notice');
    if(report.canExportAudit&&(chartQuestion.scanInChat==='coverage'||chartQuestion.scanStatusScope?.kind==='examples')){
      const offeredFor=chartQuestion;
      chartReadingDock?.offerAction?.(()=>{
        if(chartQuestion!==offeredFor)return;
        if(!tradeDesk.saveScanAudit())present(phrase('There is no completed scan to download right now.','Şu anda indirilebilecek tamamlanmış tarama yok.'));
      },phrase('Download all scan results','Tüm tarama kaydını indir'));
    }
    return;
  }
  if(chartQuestion.studyRequest&&(chartQuestion.averageScope!==adamAverageKey()||chartQuestion.studyOffset!==chartOffset)){
    present(phrase('The chart changed. Refresh this snapshot.','Grafik değişti. Özeti yeniden iste.'));return;
  }
  if(chartQuestion.averageScope&&chartQuestion.averageScope!==adamAverageKey()){
    present(phrase('The chart changed. Repeat the test on this symbol.','Grafik değişti. Bu sembol için testi yeniden çalıştır.'));return;
  }
  if(chartQuestion.historicalRange&&chartQuestion.historicalRange.identity!==guidedIdentity()){
    present(phrase('Chart changed. Ask for the historical levels again.','Grafik değişti. Geçmiş seviyeleri yeniden sor.'));return;
  }
  if(chartQuestion.drawingOwnershipAnswer){
    const {group,snapshot}=chartQuestion.drawingOwnershipAnswer;
    if(JSON.stringify(snapshot)!==JSON.stringify(adamDrawingOwnershipSnapshot(group))){
      present(phrase('The chart or drawing list changed. Ask for the current drawings.',
        'Grafik veya çizim listesi değişti. Güncel çizimleri tekrar sor.'),'notice');return;
    }
    present(adamDrawingOwnershipRows(snapshot,group,phrase).join('\n'),snapshot?'ready':'blocked');return;
  }
  if(chartQuestion.workspaceReply){
    present(chartQuestion.workspaceReply,chartQuestion.rangeVerified?'ready':'notice',null,chartQuestion.workspaceDetails);return;
  }
  if(chartQuestion.removeDrawing){
    const {object,result}=chartQuestion.removeDrawing;
    const label=phrase(object.en,object.tr);
    const messages={
      removed:label+phrase(': last drawing of this type removed.',': bu türün son çizimi kaldırıldı.'),
      cancelled:label+phrase(': drawing in progress cancelled.',': henüz tamamlanmamış çizim iptal edildi.'),
      absent:label+phrase(': no drawing of this type in this chart.',': bu grafikte kaldırılacak çizim yok.'),
      unavailable:phrase('Open the matching chart to remove its drawing.','Çizimi kaldırmak için ait olduğu grafiği aç.'),
    };
    present(messages[result],result==='removed'||result==='cancelled'?'ready':'notice');return;
  }
  if(chartQuestion.chartClarification){
    const {kind,afterPlan}=chartQuestion.chartClarification;
    present(kind==='obp'?phrase(
      'What do you mean by OBP? If you mean order block, tell me whether you want an explanation or a chart study.',
      'OBP ile neyi kastediyorsun? Order block ise açıklama mı, grafikte incelememi mi istiyorsun?'):
      afterPlan?phrase('There is no verified trade plan to draw. Name a tool if you want a manual drawing, e.g. “draw Fibonacci”.',
        'Grafiğe çizebileceğim teyitli bir işlem planı yok. Elle çizmek istiyorsan aracı yaz: örneğin «fib çiz».'):
        phrase('What should I draw? For example, “draw Fibonacci” or “show FVG”.','Neyi çizmemi istiyorsun? Örneğin «fib çiz» veya «FVG göster».'));
    return;
  }
  if(chartQuestion.drawingObject){
    const {object,chosen,notePending,remaining=object.points}=chartQuestion.drawingObject;
    const name=phrase(object.en,object.tr);
    present(notePending?phrase('Write the note, then choose its position on the chart.','Notunu yaz, ardından grafikte yerini seç.'):
      chosen?name+phrase(' selected. Choose '+remaining+' point(s) on the chart.',
      ' seçildi. Grafikte '+remaining+' nokta seç.'):
      phrase('Open a loaded candle chart to use drawing tools.','Nesneleri kullanmak için mum grafiğini aç.'),chosen?'ready':'blocked');
    return;
  }
  if(chartQuestion.smaChoice){
    present(phrase('Which layer: SMA20 or SMA50? Nothing was changed.',
      'Hangi katman: SMA20 mi SMA50 mi? Grafik değiştirilmedi.'));return;
  }
  if(chartQuestion.layerCommandResult){
    const q=chartQuestion.layerCommandResult;
    if(q.kind==='applying')return;
    present(q.kind==='applied'?q.name+(q.enabled?phrase(' is on.',' açıldı.'):phrase(' is off.',' kapatıldı.')):
      q.kind==='changed'?phrase('Chart or layer changed. Nothing was applied.','Grafik veya katman değişti. Değişiklik uygulanmadı.'):
      phrase('The new layer state could not be verified.','Yeni katman durumu doğrulanamadı.'));
    return;
  }
  if(chartQuestion.layerCommand){
    const q=chartQuestion.layerCommand,control=activeAdamLayerControl(q.id);
    if(!control.ready||control.spotlight||q.checkAfter&&q.owner!==chartTabOwner()||q.scope!==control.scope||q.before!==control.before||q.before!==control.actual){
      chartReadingDock?.showResearchAction(null);
      present(control.spotlight?phrase('Exit temporary layer focus before changing a layer.',
        'Katmanı değiştirmeden önce geçici katman odağını kapat.'):
        phrase('Chart or layer changed or is unavailable. Nothing was applied.',
          'Grafik veya katman değişti ya da kullanılamıyor. Değişiklik uygulanmadı.'));return;
    }
    if(q.before===q.enabled){
      chartReadingDock?.showResearchAction(null);
      present(q.name+(q.enabled?phrase(' is already on.',' zaten açık.'):phrase(' is already off.',' zaten kapalı.')));return;
    }
    present([currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source,
      q.name+' · '+(q.enabled?phrase('Will be turned on','Açılacak'):phrase('Will be turned off','Kapatılacak')),
      q.checkAfter?phrase('After confirmation, I will check this layer again.',
        'Onaydan sonra bu göstergenin durumunu tekrar kontrol edeceğim.'):
        phrase('Only the display layer changes.','Yalnız grafik katmanının görünürlüğü değişir.')].join('\n'),'ready');
    chartReadingDock?.showResearchAction(()=>applyAdamLayerCommand(q),q.original,phrase('Apply layer change','Katman değişikliğini uygula'));return;
  }
  if(chartQuestion.customSetupAnswer){
    const q=chartQuestion.customSetupAnswer;
    if(JSON.stringify(q)!==JSON.stringify(currentAdamCustomSetup())){
      present(phrase('Chart or custom indicator changed. Ask again.','Grafik veya özel gösterge değişti. Tekrar sor.'),'notice');return;
    }
    if(q.kind==='unavailable'){
      present(phrase('I cannot verify custom indicator settings in this view.',
        'Bu görünümde özel göstergenin ayarlarını doğrulayamıyorum.'),'blocked');return;
    }
    if(q.kind==='none'){
      present(phrase('No custom EMA, SMA or Bollinger indicator is configured on this chart.',
        'Bu grafikte ayarlanmış özel EMA, SMA veya Bollinger yok.'),'ready');return;
    }
    const label=q.type==='BB'?'Bollinger':q.type;
    present(phrase('Configured: ','Ayarlı özel gösterge: ')+label+' · '+phrase('Periods: ','Dönem: ')+q.periods.join(' / ')+'\n'+
      (q.focused?phrase('Temporarily hidden in layer focus.','Katman odağı nedeniyle geçici olarak gizli.'):
        phrase('This reports the settings, not whether a line has been drawn.','Bu, gösterge ayarıdır; çizginin çizildiğini doğrulamaz.')),'ready');return;
  }
  if(chartQuestion.namedLayerStatus){
    const {id,status}=chartQuestion.namedLayerStatus;
    const current=currentAdamNamedLayerStatus(id);
    if(JSON.stringify(status)!==JSON.stringify(current)){
      present(phrase('Chart or layer state changed. Ask again.','Grafik veya gösterge durumu değişti. Tekrar sor.'),'notice');return;
    }
    const detail={
      on:phrase('enabled. This does not confirm a signal on the chart.','açık. Bu, grafikte doğrulanmış bir sinyal olduğu anlamına gelmez.'),
      off:phrase('off.','kapalı.'),
      hidden:phrase('enabled, but hidden in the object tree.','açık, ancak nesne ağacında gizli.'),
      'outside-focus':phrase('enabled, but hidden by temporary focus on another layer.','açık, ancak başka bir katman odakta olduğu için görünmüyor.'),
      unavailable:phrase('I could not verify its status in this view.','bu görünümde durumunu doğrulayamadım.'),
    }[status.kind];
    present(status.name+': '+detail,status.kind==='unavailable'?'blocked':'ready');return;
  }
  if(chartQuestion.indicatorDialogue){
    const r=adamIndicatorDialogueReply(chartQuestion.indicatorDialogue);
    present(r.text,r.blocked?'blocked':'ready',null,r.details);return;
  }
  if(chartQuestion.layerInventory){
    const q=chartQuestion.layerInventory;
    if(q.scope!==adamLayerScope()){
      present(phrase('Chart or layers changed. Ask for the current layers again.',
        'Grafik veya katmanlar değişti. Güncel katmanları tekrar sor.'));return;
    }
    if(view!=='bars'||state!=='ready'||!q.result){
      present(phrase('Open a ready candle chart to inspect its active layers.',
        'Açık katmanları görmek için verisi hazır bir mum grafiği aç.'),'blocked');return;
    }
    const {active,preset,focused}=q.result;
    present([currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source,
      focused?phrase('Temporarily focused layer: ','Geçici odak katmanı: ')+focused:
        active.length?phrase('Enabled chart layers: ','Açık grafik katmanları: ')+active.join(' · '):
        phrase('No chart layers enabled','Açık grafik katmanı yok'),
      preset?.length?phrase('Enabled outside focus mode: ','Odak dışında açık olanlar: ')+preset.join(' · '):'',
      phrase('Enabled does not mean every visible candle has a verified mark.',
        'Bir katmanın açık olması, her mumda doğrulanmış işaret bulunduğu anlamına gelmez.')].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.statEvidence){
    const q=chartQuestion.statEvidence;
    if(!q.measure){
      present(phrase('Ask for a candle statistic first; there is no measured sample to explain.',
        'Önce mum istatistiği iste; açıklanacak ölçülmüş örneklem yok.'));return;
    }
    const lines=currentAdamStatEvidence(q);
    if(!lines){
      chartReadingDock?.showResearchAction(null);
      present(phrase('The measured sample has changed. Run the statistic again for this chart.',
        'Ölçülen örneklemin bağlamı değişti. Bu grafik için istatistiği yeniden iste.'));return;
    }
    const feedName=q.feed==='CSV'?phrase('Local CSV','Yerel CSV'):q.feed;
    present([q.symbol+' · '+q.interval+phrase('m',' dk')+' · '+feedName,...lines,reportSaveNotice(q.saveResult)].filter(Boolean).join('\n'),'ready');
    offerAdamStatSave(q,'statEvidence');
    return;
  }
  if(chartQuestion.statScopeNotice){
    const q=chartQuestion.statScopeNotice;
    const text=q.kind==='ambiguous'?phrase('Choose one matching market first: ','Önce eşleşen piyasalardan birini seç: ')+q.choices.join(' · '):
      q.kind==='unknown'?phrase('No exact catalog match for: ','Katalogda tam eşleşme yok: ')+q.prefix:
      phrase('Select the requested chart first: ','Önce istenen grafiği aç: ')+q.symbol+
      ' · '+phrase('Currently open: ','Açık grafik: ')+currentSymbol()[0];
    present(text+' · '+phrase('No sample was measured and the chart stayed unchanged.',
      'Örneklem hesaplanmadı ve grafik değiştirilmedi.'));return;
  }
  if(chartQuestion.streakStudy){
    const q=chartQuestion.streakStudy;
    const current=chartReadinessEvidence({last:bars[visibleCandleEnd()-1]?.[0],minutes:Number(loadedInterval),showSource:true});
    if(q.kind!==current.kind||q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||q.feed!==source||
      q.replay!==replayEnd||q.offset!==chartOffset||q.view!==view||q.data!==bars){
      chartReadingDock?.showResearchAction(null);
      present(phrase('The candle sample changed. Ask again on this chart.',
        'Mum örneği değişti. Bu grafikte tekrar sor.'));return;
    }
    if(q.dailyNeeded){
      chartReadingDock?.showResearchAction(null);
      present(phrase('Open the daily (1D) chart for a question about days. The timeframe was not changed.',
        'Günleri ölçmek için günlük (1G) grafiği aç. Zaman aralığı değiştirilmedi.'));return;
    }
    if(!q.rows){
      chartReadingDock?.showResearchAction(null);
      present(phrase('No verified closed candles are available for that study.',
        'Bu ölçüm için doğrulanmış kapanmış mum yok.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk')+' · '+q.headline,...q.rows,reportSaveNotice(q.saveResult)].filter(Boolean).join('\n'),'ready');
    offerAdamStatSave(q,'streakStudy');return;
  }
  if(chartQuestion.candleStats){
    const q=chartQuestion.candleStats;
    const end=visibleCandleEnd(), current=chartReadinessEvidence({last:bars[end-1]?.[0],minutes:Number(loadedInterval),showSource:true});
    const currentRows=bars.slice(Math.max(0,end-q.request.limit),Math.max(0,end));
    if(q.kind!==current.kind||q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||
      q.feed!==source||q.replay!==replayEnd||q.offset!==chartOffset||q.view!==view||
      q.evidence!==JSON.stringify(currentRows.map(row=>Array.isArray(row)?row.slice(0,5):null))){
      chartReadingDock?.showResearchAction(null);
      present(phrase('The candle sample changed. Ask again on this chart.',
        'Mum örneği değişti. Bu grafikte tekrar sor.'));return;
    }
    if(!q.rows){
      chartReadingDock?.showResearchAction(null);
      present(phrase('There are no verified closed candles for this count.','Bu sayım için doğrulanmış kapanmış mum yok.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk')+' · '+q.headline,...q.rows,reportSaveNotice(q.saveResult)].filter(Boolean).join('\n'),'ready');
    offerAdamStatSave(q,'candleStats');return;
  }
  if(chartQuestion.smaReading||chartQuestion.rsiAtrReading||chartQuestion.smaCrossReading){
    const q=chartQuestion.smaReading??chartQuestion.rsiAtrReading??chartQuestion.smaCrossReading;
    const kind=chartQuestion.smaReading?'sma':chartQuestion.smaCrossReading?'cross':'rsiAtr';
    const current=currentAdamIndicatorReading(q.request,kind);
    const en=kind==='sma'?'SMA':kind==='cross'?'SMA crossing':'RSI/ATR';
    const tr=kind==='sma'?'SMA':kind==='cross'?'SMA kesişimi':'RSI/ATR';
    if(q.scope!==current.scope||q.signature!==current.signature){
      present(phrase('The '+en+' sample changed. Ask again on this chart.',
        tr+' örneği değişti. Bu grafikte tekrar sor.'));return;
    }
    if(!current.rows){
      present(phrase('There are no verified closed candles to read '+en+' in this view.',
        'Bu görünümde '+tr+' için doğrulanmış kapanmış mum yok.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk'),current.headline,...current.rows].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.workshopRun){
    const q=chartQuestion.workshopRun;
    chartReadingDock?.showResearchAction(null);
    present(q.text,q.kind);return;
  }
  if(chartQuestion.chartTabAction){
    const q=chartQuestion.chartTabAction;present(q.text,q.kind);return;
  }
  if(chartQuestion.archiveCsv){
    chartReadingDock?.showResearchAction(null);
    const q=chartQuestion.archiveCsv;
    present(q.text,q.kind);return;
  }
  if(chartQuestion.alertConfirmation){
    chartReadingDock?.showResearchAction(null);
    const receipt=chartQuestion.alertConfirmation;
    if(receipt.kind==='armed'){
      const verified=currentAdamAlertStatus();
      if(verified.status.kind==='armed'&&JSON.stringify(receipt.scope)===JSON.stringify(verified.scope)&&
         ['level','mode','direction'].every(k=>receipt.status[k]===verified.status[k])){
        present([receipt.scope.symbol+' · '+receipt.scope.interval+phrase('m',' dk'),
          ...formatAdamAlertStatus(verified.status,{phrase,price:priceText})].join('\n'),'ready');return;
      }
      present(phrase('The current alarm could not be verified. Check alarm status.',
        'Alarmın güncel durumu doğrulanamadı. Alarm durumunu sor.'));return;
    }
    present(receipt.kind==='missing'?phrase('No eligible preview was shown. Ask for a fresh price alarm preview.',
      'Onaylanabilir bir taslak yok. Önce fiyat, yön ve koşulla yeniden alarm iste.'):
      receipt.kind==='reference-changed'?phrase('The price reference changed. No alarm was set. Ask for a new preview.',
      'Fiyat referansı değişti. Alarm kurulmadı. Yeni taslak iste.'):
      phrase('The chart, alarm or draft changed or expired. No alarm was set.',
        'Grafik, alarm veya taslak değişti ya da onay süresi doldu. Alarm kurulmadı.'));return;
  }
  if(chartQuestion.alertTransfer){
    chartReadingDock?.showResearchAction(null);
    present(chartQuestion.alertTransfer==='transferred'?
      phrase('Settings copied to the form. No alarm was created.','Ayarlar forma aktarıldı. Alarm kurulmadı.'):
      phrase('The chart, alarm or form changed. Nothing was copied.','Grafik, alarm veya form değişti. Ayarlar aktarılmadı.'));
    return;
  }
  if(chartQuestion.alertModeStatus){
    chartReadingDock?.showResearchAction(null);
    present(chartQuestion.alertModeStatus==='cancelled'?
      phrase('Alarm draft cancelled. No alarm was changed.','Alarm taslağı iptal edildi. Alarm değiştirilmedi.'):
      phrase('The chart or alarm changed. Ask for a new preview.','Grafik veya alarm değişti. Yeni bir ön izleme iste.'));
    return;
  }
  if(chartQuestion.alertPreview){
    chartReadingDock?.showResearchAction(null);
    const q=chartQuestion.alertPreview,c=currentAdamAlertStatus();
    const current=evaluateAdamAlertDraft(q.request,c.scope,c.status);
    if(q.key!==c.key||JSON.stringify(q.result)!==JSON.stringify(current)||
       q.result.kind==='needs-mode'&&q.status!==JSON.stringify(c.status)){
      present(phrase('The chart or alarm changed. Ask for a new preview.',
        'Grafik veya alarm değişti. Yeni bir ön izleme iste.'));return;
    }
    const price=value=>value.toLocaleString(phrase('en-US','tr-TR'),{useGrouping:false,maximumFractionDigits:8});
    const reference=current.kind==='preview'?formatClosedAlarmReference(q.reference,{phrase,time:timeLabel}):[];
    if(q.ticket===undefined&&current.kind==='preview'&&q.formSlot&&!pairWorkspace?.isOpen())
      q.ticket=priceAlarmPanel?.prepareConfirmation(c.scope,q.formSlot,{...current,asInput:q.request.asInput})??null;
    const rows=formatAdamAlertDraft(current,{phrase,price});
    if(q.ticket)rows.push(phrase('Type “Confirm this alarm” within 90 seconds to set it.',
      'Kurmak için 90 saniye içinde “Bu alarmı onayla” yaz.'));
    present([...rows,...reference].join('\n'),current.kind==='preview'?'ready':'notice');
    if(current.kind==='preview'&&q.formSlot&&q.formSlot===priceAlarmPanel?.draftSlot(c.scope)){
      chartReadingDock?.showResearchAction(()=>transferAdamAlertPreview(q),q.original,
        phrase('Copy settings to form','Ayarları forma aktar'));
    }
    return;
  }
  if(chartQuestion.alarmDiagnosis){
    const q=chartQuestion.alarmDiagnosis,current=currentAdamAlertStatus();
    if(q.key!==current.key||JSON.stringify(q.status)!==JSON.stringify(current.status)||
       q.status.kind==='paused'&&q.reason!==current.reason){
      present(phrase('The chart or alarm changed. Ask for the current reason.',
        'Grafik veya alarm değişti. Güncel nedeni tekrar sor.'));return;
    }
    const {symbol,interval,source:feed}=q.scope;
    const rows=formatAlarmDiagnosis(q.status,q.reason,{phrase});
    present([feed&&symbol+' · '+interval+phrase('m',' dk')+' · '+feed,...rows].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.memorySettingsResult){
    chartReadingDock?.showResearchAction(null);
    const result=chartQuestion.memorySettingsResult;
    present(result==='opened'?phrase('Chart memory settings opened. Nothing was changed.',
      'Grafik hafızası ayarları açıldı. Değişiklik yapılmadı.'):
      result==='changed'?phrase('The chart or topic changed. Ask again.', 'Grafik veya konu değişti. Yeniden sor.'):
      phrase('Chart memory settings could not be opened.','Grafik hafızası ayarları açılamadı.'));
    return;
  }
  if(chartQuestion.scopedMemoryRead){
    chartReadingDock?.showResearchAction(null);
    const q=chartQuestion.scopedMemoryRead,scope=adamStudyScope();
    const current=readAdamScopedMemory(scope,adamContext);
    if(JSON.stringify(q.scope)!==JSON.stringify(scope)||JSON.stringify(q.status)!==JSON.stringify(current)){
      present(phrase('The chart or its saved topic changed. Ask again.',
        'Grafik veya kayıtlı konu değişti. Yeniden sor.'));return;
    }
    const title=scope?[scope.symbol,scope.interval+phrase('m',' dk'),scope.source].join(' · '):'';
    present([title,...formatAdamScopedMemory(current,{phrase})].filter(Boolean).join('\n'),'ready');
    if(scope)chartReadingDock?.showResearchAction(()=>openAdamMemorySettings(q),q.original,
      phrase('View chart memory settings','Grafik hafızası ayarlarını gör'));
    return;
  }
  if(chartQuestion.alertStatus){
    const q=chartQuestion.alertStatus;
    const now=currentAdamAlertStatus();
    if(q.key!==now.key||JSON.stringify(q.status)!==JSON.stringify(now.status)){
      present(phrase('The chart or alarm changed. Ask again for current status.',
        'Grafik veya alarm değişti. Güncel durumu tekrar sor.'));return;
    }
    const {symbol,interval,source:feed}=q.scope;
    const rows=formatAdamAlertStatus(q.status,{phrase,price:priceText});
    present([feed&&symbol+' · '+interval+phrase('m',' dk')+' · '+feed,...rows].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.closedCandleReading){
    const q=chartQuestion.closedCandleReading;
    const end=visibleCandleEnd(),row=bars[end-1];
    const current=chartReadinessEvidence({last:row?.[0],minutes:Number(loadedInterval),showSource:true});
    if(q.kind!==current.kind||q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||q.feed!==source||
        q.view!==view||q.replay!==replayEnd||q.offset!==chartOffset||q.row!==JSON.stringify(row?.slice(0,5)??null)||
        q.fieldOwner&&(q.fieldOwner!==chartTabOwner()||state!=='ready'||pairWorkspace?.isOpen()||
          String(byId('lens')?.value)!==String(loadedInterval))||
        q.comparison&&q.prior!==JSON.stringify(bars[end-2]?.slice(0,5)??null)){
      present(phrase('The displayed candle changed. Ask again for this chart.',
        'Görünen mum değişti. Bu grafik için tekrar sor.'));return;
    }
    if(!q.rows){
      present(q.comparison?phrase('This view does not have two verified consecutive closed candles.',
        'Bu görünümde doğrulanmış iki ardışık kapanmış mum yok.'):
        phrase('There is no verified closed candle in this view.','Bu görünümde doğrulanmış kapanmış mum yok.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk'),q.headline,...q.rows].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.entryDiagnosis){
    const q=chartQuestion.entryDiagnosis;
    const latest=describeChartDecision(decisionInput??chartDecisionInput(),phrase);
    if(q.scope!==chartDiagnosisKey()||q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||
      q.feed!==source||q.plan!==frozenTradePlan||q.data!==latest?.data||q.entry!==latest?.entry){
      present(phrase('The chart decision changed. Ask again for the current reason.',
        'Grafik kararı değişti. Güncel nedeni tekrar sor.'));return;
    }
    const answerLines=explainAdamEntryStatus(latest,phrase);
    if(!answerLines){
      present(phrase('No verified chart decision is available.','Doğrulanmış grafik kararı yok.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk')+' · '+q.feed,...answerLines].join('\n'));
    return;
  }
  if(chartQuestion.watchLevel){
    const q=chartQuestion.watchLevel;
    const read=readAdamActiveWatch(q.request);
    if(q.changed||read?.key!==q.proof?.key){
      present(phrase('The active channel changed. Ask again for current levels.','Aktif kanal değişti. Güncel seviyeleri tekrar sor.'),'blocked');return;
    }
    if(!read?.levels.length){
      const fxIssue=!q.request.fx?null:
        !adamFxSample()?phrase('Open one loaded candle chart and try again.','Tek bir mum grafiği aç ve veriler yüklenince tekrar dene.'):
        q.request.fxPart&&readAdamActiveWatch({kind:'slopedChannel',fx:true})?
          phrase('That channel is unavailable in this window. Try “Draw FX” to see available zones.',
            'Bu aralıkta seçilen kanal hesaplanamadı. Mevcut bölgeler için “FX çiz” yaz.'):
        phrase('FX needs 13 consecutive closed candles and a measurable range. Try a shorter interval.',
          'FX için art arda kapanmış en az 13 geçerli mum ve fiyat aralığı gerekiyor. Daha kısa bir zaman dilimi dene.');
      present(q.request.fx?fxIssue:
        q.request.history?phrase('No verified previous channel is in this chart window. Nothing was drawn.',
        'Bu görünümde kapanışla kırılmış eski eğimli kanal doğrulanmadı. Çizim yapmadım.'):
        phrase('I could not verify active channel boundaries from the closed candles. No level was drawn.',
        'Kapanmış mumlarda teyitli aktif kanal sınırı bulamadım. Grafiğe seviye çizilmedi.'),'blocked');return;
    }
    const drawn=Boolean(q.started&&guided.get()?.visible&&guided.get().watch?.channel?.key===read.key);
    if(q.request.fx){
      const report=adamFxText(read,'draw'),details=[report.details];
      if(drawn&&!q.fxReceipt)q.fxReceipt={fxScope:read.fxScope,interval:read.interval,offset:chartOffset,
        replay:replayEnd,cutoff:read.cutoff,key:read.key,part:q.request.fxPart};
      if(q.fit)details.push(phrase('Price scale was fitted to the FX range.','Fiyat ölçeği FX bölgelerini gösterecek şekilde ayarlandı.'));
      if(drawn)details.push(read.levels.length===4?phrase('Both channels marked on the chart.','İki kanal da grafikte işaretlendi.'):
        phrase('One channel marked on the chart.','Grafikte tek kanal işaretlendi.'));
      present(report.text,'ready',null,details.join('\n'));
      if(!q.started)chartReadingDock?.showResearchAction(()=>openAdamActiveWatch(q),q.original,phrase('Show on chart','Grafikte göster'));
      return;
    }
    const lines=read.levels.map(item=>(item.role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin'))+' '+priceText(item.price));
    if(drawn)lines.push(phrase('Marked on the chart.','Grafikte işaretlendi.'));
    if(q.request.trigger)lines.push(phrase('Channel boundaries are watch levels, not a confirmed entry.',
      'Bunlar kanal izleme seviyeleri; teyitli giriş değil.'));
    if(q.request.kind==='slopedChannel')lines.unshift(q.request.history?phrase('Previous channel','Eski kanal'):
      read.direction==='up'?phrase('Rising channel','Yükselen kanal'):phrase('Falling channel','Düşen kanal'));
    if(q.request.history)lines.push(phrase('Break close: ','Kırılım kapanışı: ')+timeLabel(read.cutoff));
    const evidence=q.request.kind==='slopedChannel'?phrase('Prior 20 closed candles · near each boundary: ',
      'Önceki 20 kapanmış mum · sınır yakınında: ')+read.levels.map(l=>
        (l.role==='roof'?phrase('roof','çatı'):phrase('floor','zemin'))+' '+l.touches).join(' / '):
      phrase('Last closed candle: ','Son kapanmış mum: ')+timeLabel(read.cutoff);
    present(lines.join(' · '),'ready',null,evidence);
    if(!q.started)chartReadingDock?.showResearchAction(()=>openAdamActiveWatch(q),q.original,phrase('Show on chart','Grafikte göster'));
    return;
  }
  if(chartQuestion.channelSummary){
    const q=chartQuestion.channelSummary;
    if(q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||q.feed!==source||
      q.lastOpen!==bars.at(-1)?.[0]||(q.rows&&!currentChannelReadiness())){
      present(phrase('Chart data context changed. Ask for the current channel again.',
        'Grafik verisinin bağlamı değişti. Kanalı tekrar sor.'));return;
    }
    if(!q.rows){
      present(q.ready?phrase('The current closed candles did not verify a channel.',
        'Eldeki kapanmış mumlarla bir kanal doğrulanamadı.'):
        phrase('No current channel could be verified. Use the latest closed candles on the live chart.',
        'Güncel kanal doğrulanamadı. Canlı grafikte en son kapanmış mumlara dön.'),'blocked');return;
    }
    present([q.symbol+' · '+q.interval+phrase('m',' dk')+' · '+q.feed,...q.rows].join('\n'),'ready');return;
  }
  if(chartQuestion.fvgFocus){
    const result=chartQuestion.fvgFocus;
    present(result==='contact'?phrase('Focused on the FVG contact candle. No drawing or order was added.',
      'FVG temas mumu grafikte odaklandı. Çizim veya emir eklenmedi.'):
      result==='focused'?phrase('Focused on the FVG confirmation candle. No drawing or order was added.',
      'FVG teyit mumu grafikte odaklandı. Çizim veya emir eklenmedi.'):
      result==='changed'?phrase('The selected FVG changed. List the zones again.','Seçilen FVG değişti. Bölgeleri tekrar listele.'):
      phrase('The selected candle could not be focused.','Seçilen muma odaklanılamadı.'));
    return;
  }
  if(chartQuestion.fvgPick){
    const q=chartQuestion.fvgPick;
    const row=currentPinnedFvgRow(q.pin,currentFvgList(q.request));
    chartReadingDock?.showResearchAction(null);
    if(!row){
      present(phrase('First list FVGs on this chart again, then pick a listed number.',
        'Önce bu grafikte FVG’leri tekrar listele, sonra listedeki numarayı seç.'));return;
    }
    present([q.scope.symbol+' · '+q.scope.interval+phrase('m',' dk')+' · '+q.scope.feed,
      q.index+') '+priceText(row.lower)+' – '+priceText(row.upper),timeLabel(row.closedAt),
      ...fvgEvidenceLabels(row.evidence,phrase),phrase('Only the confirmation candle will be focused.','Yalnızca teyit mumu odaklanacak.')].join(' · '),'ready');
    chartReadingDock?.showResearchAction(()=>focusAdamFvgCandle(q),q.original,phrase('Focus candle on chart','Grafikte muma git'));return;
  }
  if(chartQuestion.imageMarket){
    const q=chartQuestion.imageMarket,current=currentAdamImageMarketTarget(),target=q.result.target;
    chartReadingDock?.showResearchAction(null);
    if(q.changed||q.image!==current.image||q.key!==current.key){
      q.changed=true;present(phrase('The image or market selection changed. Ask again.',
        'Görsel veya seçim değişti. Yeniden iste.'),'blocked');return;
    }
    if(q.result.kind==='busy'){
      present(phrase('Image reading is still running. Ask again when it finishes.',
        'Görsel incelemesi sürüyor; tamamlanınca tekrar sor.'),'notice');return;
    }
    if(q.result.kind==='none'||q.result.kind==='unclear'){
      present(phrase('I do not have a readable chart image. In ADAM use + → Open chart image for local review.',
        'Okunabilir grafik görseli yok. ADAM’da + → Grafik görselini yükle ve incele yolunu kullan.'),'blocked');return;
    }
    if(q.result.kind==='unsupported'){
      present(phrase('This symbol and timeframe combination is not selectable on the venue chart.',
        'Bu sembol ve zaman dilimi Samanyolu grafiğinde seçilemiyor.'),'blocked');return;
    }
    if(q.result.kind==='selection'){
      present(phrase('I could not confirm both the symbol and timeframe. Select them before opening the market.',
        'Sembol ve zaman dilimi birlikte belirlenemedi. Grafiği açmadan önce ikisini seç.'),'notice');
      chartReadingDock?.showResearchAction(()=>{
        const latest=currentAdamImageMarketTarget();
        if(chartQuestion?.imageMarket!==q||latest.key!==q.key||latest.image!==q.image)return;
        chartReadingDock.showChart();runScanReviewAction('identity');
      },q.original,phrase('Choose symbol and timeframe','Sembol ve zaman dilimini seç'));return;
    }
    const origin=kind=>kind==='manual'?phrase('selected by you','sen seçtin'):
      phrase('read from image, not verified','görselden okundu, doğrulanmadı');
    present([target.symbol+' ('+origin(target.symbolOrigin)+') · '+target.interval+phrase(' min',' dk')+
      ' ('+origin(target.intervalOrigin)+')',
      phrase('Opening the chart does not use prices from the image. Levels require confirmed closed market candles.',
        'Grafik açılınca görseldeki fiyatları kullanmayacağım. Seviyeler için teyitli kapanmış piyasa mumları gerekli.')].join('\n\n'),'ready');
    chartReadingDock?.showResearchAction(()=>openAdamImageMarketReview(q),q.original,
      phrase('Open market chart and check setup','Piyasa grafiğini aç ve kurulumu kontrol et'));
    return;
  }
  if(chartQuestion.imageReading){
    const query=chartQuestion.imageReading,current=currentAdamImageReading();
    chartReadingDock?.showResearchAction(null);
    if(query.image!==current.image||query.key!==current.key)query.stale=true;
    if(query.stale){
      present(phrase('The image or its reading changed. Ask again for the current image.',
        'Görsel veya okuması değişti. Açık görseli yeniden sor.'),'blocked');return;
    }
    const nextAction=facts=>{
      if(facts.kind!=='ready')return null;
      if(query.focus==='symbol'||query.focus==='interval')return facts[query.focus]?null:'identity';
      if(facts.scale==='checking')return null;
      if(facts.scale==='none')return 'calibrate';
      return !facts.symbol||!facts.interval?'identity':null;
    };
    const action=nextAction(current.facts);
    present(formatAdamImageReading(current.facts,{phrase,focus:query.focus}),current.facts.kind==='ready'?'ready':'notice');
    if(!query.opened&&action)chartReadingDock?.showResearchAction(()=>{
      if(chartQuestion?.imageReading!==query||query.stale||query.opened)return;
      const latest=currentAdamImageReading();
      if(latest.image!==query.image||latest.key!==query.key||nextAction(latest.facts)!==action){
        query.stale=true;renderChartAnswer();return;
      }
      query.opened=true;
      chartReadingDock?.showChart();
      runScanReviewAction(action);
    },query.original,action==='calibrate'?phrase('Set the price scale manually','Fiyat ölçeğini elle ayarla'):
      phrase('Choose symbol and timeframe','Sembol ve zaman dilimini seç'));
    return;
  }
  if(chartQuestion.researchPreflight){
    const q=chartQuestion.researchPreflight,current=currentAdamResearchPreflight();
    chartReadingDock?.showResearchAction(null);
    if(current.key!==q.key||current.owner!==q.owner||q.facts.kind==='ready'&&current.dataset!==q.dataset)q.stale=true;
    if(q.stale){
      present(phrase('The test inputs changed. Ask for a fresh preview.',
        'Test girdileri değişti. Yeniden ön izleme iste.'),'blocked');return;
    }
    const lines=formatAdamResearchPreflight(current.facts,{phrase,name:setupName,number:value=>String(value),time:timeLabel});
    const ready=current.facts.kind==='ready';
    if(ready&&!pairWorkspace?.isOpen()&&view==='bars'&&state==='ready'&&source&&
       String(byId('lens').value)===String(loadedInterval)){
      if(!q.shown){q.shown=true;q.shownAt=Date.now();}
      lines.push(phrase('To run this simulation, type “Confirm backtest” within 3 minutes.',
        'Bu simülasyonu çalıştırmak için 3 dakika içinde “Geçmiş testi onayla” yaz.'));
    }
    present(lines.join('\n'),ready?'ready':'blocked');
    if(ready&&!q.opened)chartReadingDock?.showResearchAction(()=>{
      if(chartQuestion?.researchPreflight!==q||q.opened||q.stale)return;
      const latest=currentAdamResearchPreflight();
      if(latest.key!==q.key||latest.facts.kind!=='ready'){q.stale=true;renderChartAnswer();return;}
      q.opened=true;
      openAdamResearchPanel();
    },q.original,phrase('Open Workshop settings','Atölye ayarlarını aç'));
    return;
  }
  if(chartQuestion.breakFocus){
    chartReadingDock?.showResearchAction(null);
    const result=chartQuestion.breakFocus;
    present(result==='focused'?phrase('The verified break candle is focused. No drawing was added.',
      'Teyitli kırılım mumu odaklandı. Grafiğe çizim eklenmedi.'):
      result==='changed'?phrase('The listed break changed. Ask for a new list.',
        'Listedeki kırılım değişti. Yeni bir liste iste.'):
        phrase('The chart focus could not be verified.','Grafik odağı doğrulanamadı.'));
    return;
  }
  if(chartQuestion.breakExplanation){
    const q=chartQuestion.breakExplanation;
    chartReadingDock?.showResearchAction(null);
    const current=q.request?currentAdamBreakInventory(q.request):null;
    const row=q.focused?currentFocusedBreakProof(q.focused):currentPinnedAdamBreak(q.pin,current);
    const matches=!q.confirmation?.kind||q.confirmation.kind===row?.kind;
    const lines=matches?formatAdamBreakExplanation(row,{phrase,price:priceText,time:timeLabel}):null;
    if(q.confirmation&&!lines){
      present(phrase('I cannot verify a confirming close for the requested break. That does not establish a wick-only touch. Select the matching break and ask again.',
        'Sorduğun kırılım için teyit kapanışını doğrulayamadım. Bu, sadece fitil olduğu anlamına gelmez. İlgili kırılımı seçip tekrar sor.'),'blocked');return;
    }
    if(!lines){
      present(phrase('List the breaks again, then name a row to explain.',
        'Kırılımları yeniden listele, sonra açıklanacak sırayı yaz.'),'blocked');return;
    }
    const header=q.focused?[currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk'),source].join(' · '):
      [current.symbol+' · '+current.interval+phrase('m',' dk'),current.source,current.headline].filter(Boolean).join(' · ');
    const verdict=q.confirmation?phrase('Confirmed by a candle close for the selected break.',
      'Seçili kırılım mum kapanışıyla teyit edildi.'):null;
    present([header,verdict,...lines].filter(Boolean).join('\n'),'ready');return;
  }
  if(chartQuestion.breakPick){
    const q=chartQuestion.breakPick;
    chartReadingDock?.showResearchAction(null);
    const row=q.request&&currentPinnedAdamBreak(q.pin,currentAdamBreakInventory(q.request));
    if(!row){
      present(phrase('Ask for a current break list, then choose a matching row.',
        'Önce güncel kırılım listesini iste, sonra eşleşen bir sırayı seç.'));return;
    }
    present([row.kind,row.side==='up'?phrase('Up','Yukarı'):phrase('Down','Aşağı'),priceText(row.level),
      timeLabel(row.closedAt),phrase('Only this confirmed candle will be focused.','Yalnız bu teyit mumu odaklanacak.')].join(' · '),'ready');
    chartReadingDock?.showResearchAction(()=>focusAdamBreakCandle(q),q.original,phrase('Focus break candle','Kırılım mumuna git'));return;
  }
  if(chartQuestion.breakInventory){
    const q=chartQuestion.breakInventory;
    if(q.unsupported){
      present(phrase('Ask for 1 to 3 break rows. No marks were changed.',
        'En fazla 3 kırılım listeleyebilirim. Grafikteki işaretler değiştirilmedi.'));return;
    }
    const current=currentAdamBreakInventory(q.request);
    if(q.scope!==current.scope||JSON.stringify(q.result)!==JSON.stringify(current.result)){
      present(phrase('The break sample changed. Ask again on this chart.',
        'Kırılım örneği değişti. Bu grafikte tekrar sor.'));return;
    }
    const result=formatAdamBreakInventory(current.result,{phrase,price:priceText,time:timeLabel});
    if(!result){
      present(phrase('No verified closed candle chart is available here.','Bu görünümde doğrulanmış kapanmış mum grafiği yok.'),'blocked');return;
    }
    const header=[q.symbol+' · '+q.interval+phrase('m',' dk'),q.source,current.headline].filter(Boolean).join(' · ');
    present([header,...result].join('\n'),'ready');return;
  }
  if(chartQuestion.fvgFollowup){
    const q=chartQuestion.fvgFollowup,{pin,kind}=q,data=revealed(),cadence=Number(loadedInterval)*60;
    if(q.listedIndex&&(!pin||q.owner!==chartTabOwner()||q.broker!==chartBroker||pairWorkspace?.isOpen())){
      chartReadingDock?.showResearchAction(null);
      present(phrase('List FVGs on this chart again, then ask about an existing row.',
        'Bu grafikte FVG’leri yeniden listele, sonra listedeki bir numarayı sor.'),'blocked');return;
    }
    if(!pin){
      chartReadingDock?.showResearchAction(null);
      present(phrase('First ask “Where is the FVG?” on this chart.',
        'Önce bu grafikte “FVG nerede?” diye sor.'),'blocked');return;
    }
    const evidence=recheckAdamFvgFollowup(pin,adamFvgFollowupScope(data),data,cadence,{timeline:kind==='first-touch'});
    if(!evidence){
      q.focusInvalidated=true;chartReadingDock?.showResearchAction(null);
      present(phrase('I could not verify the same FVG on this chart. Ask me to locate it again.',
        'Aynı FVG’yi bu grafikte doğrulayamadım. Bölgeyi yeniden bulmamı iste.'),'blocked');return;
    }
    const text=kind==='first-touch'?formatAdamFvgFirstTouch(evidence,{phrase,time:timeLabel}):
      kind==='contact'&&['partial','near-edge','far-edge'].includes(evidence.touch)?
      phrase('Yes, a wick touched this FVG.','Evet, fitil bu FVG’ye temas etti.'):
      evidence.touch==='far-edge'?phrase('The wick reached the far edge of this FVG.','Fitil bu FVG’nin uzak sınırına ulaştı.'):
      ['partial','near-edge'].includes(evidence.touch)?phrase('The wick touched the zone; the far edge was not verified.',
        'Fitil bölgeye temas etti; uzak sınıra ulaştığı doğrulanmadı.'):
      evidence.touch==='no-touch'?phrase('No wick touched this FVG in the checked candles.',
        'Kontrol edilen mumlarda bu FVG’ye fitil teması yok.'):
      phrase('Contact could not be verified for this FVG.','Bu FVG için temas doğrulanamadı.');
    present([q.listedIndex?phrase('List row ','Liste sırası ')+q.listedIndex:null,text,'FVG '+priceText(pin.lower)+' – '+priceText(pin.upper)+' · '+
      phrase('Formed: ','Oluşum: ')+timeLabel(pin.third+cadence),
      [currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · '),
      fvgEvidenceLabels(evidence,phrase).join(' · '),
      phrase('Last checked candle close: ','Kontrol edilen son mum kapanışı: ')+timeLabel(data.at(-1)[0]+cadence)].filter(Boolean).join('\n'),'ready');
    if(q.listedIndex){chartReadingDock?.showResearchAction(null);return;}
    if(kind==='first-touch'){
      const contact=adamFvgContactCandle(evidence,data,cadence);
      if(!Object.hasOwn(q,'contactKey'))q.contactKey=contact?.key??null;
      if(!q.focusInvalidated&&contact&&contact.key===q.contactKey)
        chartReadingDock?.showResearchAction(()=>focusAdamFvgFollowup(q,contact),q.original,
          phrase('Focus contact candle','Temas mumuna git'));
      else{q.focusInvalidated=true;chartReadingDock?.showResearchAction(null);}
    }else if(!q.focusInvalidated)chartReadingDock?.showResearchAction(()=>focusAdamFvgFollowup(q),q.original,
      phrase('Focus candle on chart','Grafikte muma git'));
    else chartReadingDock?.showResearchAction(null);
    return;
  }
  if(chartQuestion.fvgInventory){
    const q=chartQuestion.fvgInventory;
    if(q.invalid){
      present(phrase('For a list, ask “List the last 3 FVGs”. No marks were changed.',
        'Liste için “Son 3 FVG’yi listele” yaz. Grafikteki işaretler değiştirilmedi.'));return;
    }
    if(q.symbol!==currentSymbol()[0]||q.interval!==String(loadedInterval)||q.feed!==source||q.replay!==replayEnd||
      q.end!==revealed().at(-1)?.[0]){
      present(phrase('Chart context changed. Ask again on this chart.','Grafik bağlamı değişti. Bu grafikte tekrar iste.'));return;
    }
    if(view!=='bars'||state!=='ready'||!analysis||source==='CSV'){
      present(phrase('Open a market candle chart with closed data first.','Önce kapanmış verisi olan bir piyasa mum grafiği aç.'),'blocked');return;
    }
    if(q.request.contactSummary&&(q.owner!==chartTabOwner()||q.broker!==chartBroker||pairWorkspace?.isOpen())){
      present(phrase('Chart context changed. Ask on the active single chart.',
        'Grafik bağlamı değişti. Aktif tekli grafikte tekrar iste.'),'notice');return;
    }
    if(q.request.contactSummary&&(!['Kraken','biquote'].includes(source)||
        !Number.isSafeInteger(q.end)||q.end+Number(q.interval)*60>Date.now()/1000)){
      present(phrase('I could not verify a closed-candle window for FVG contact.',
        'FVG teması için kapanmış mum penceresini doğrulayamadım.'),'blocked');return;
    }
    const snapshot=q.request.contactSummary?(q.snapshot=currentFvgList(q.request)):(q.snapshot??=currentFvgList(q.request));
    const rows=snapshot?.rows??[];
    const header=[q.symbol+' · '+q.interval+phrase('m',' dk'),q.feed,phrase('Loaded closed candles','Yüklenen kapanmış mumlar'),
      q.replay!==null?phrase('Replay','Mum tekrarı'):''].filter(Boolean).join(' · ');
    if(!rows.length){
      present(header+'\n'+phrase('No verified matching FVG in this window.','Bu pencerede doğrulanmış eşleşen FVG yok.'),'blocked');return;
    }
    const reached=rows.flatMap((row,index)=>row.evidence.touch==='far-edge'?[index+1]:[]);
    const contact=q.request.contactSummary?[reached.length?
      phrase('Far edge reached by a wick: ','Fitilin uzak sınıra ulaştığı FVG: ')+reached.join(', '):
      phrase('No verified far-edge contact in these rows.','Bu satırlarda doğrulanmış uzak sınır teması yok.'),
      phrase('Wick contact does not prove a close through the zone.','Fitil teması, bölgenin ötesinde mum kapanışı olduğunu kanıtlamaz.')]:[];
    present([header,...contact,...rows.map((row,index)=>[
      (index+1)+') '+priceText(row.lower)+' – '+priceText(row.upper),
      timeLabel(row.closedAt),...fvgEvidenceLabels(row.evidence,phrase),
    ].join(' · ')),phrase('List only; nothing was drawn.','Yalnızca liste; grafiğe çizim eklenmedi.')].join('\n'),'ready');
    return;
  }
  if(chartQuestion.chartIdentityAnswer){
    const q=chartQuestion.chartIdentityAnswer;
    if(JSON.stringify(q)!==JSON.stringify(currentAdamChartIdentity())){
      present(phrase('Chart context changed. Ask again on this chart.','Grafik bağlamı değişti. Bu grafikte tekrar iste.'),'notice');return;
    }
    present(adamChartIdentityText(q,phrase),q.kind==='chart'?'ready':'blocked');return;
  }
  if(chartQuestion.liveQuoteAnswer){
    const q=chartQuestion.liveQuoteAnswer;
    if(q.key!==liveScopeKey()||q.paired!==Boolean(pairWorkspace?.isOpen())){
      present(phrase('Chart context changed. Ask again on this chart.','Grafik bağlamı değişti. Bu grafikte tekrar iste.'),'notice');return;
    }
    const quote=!q.paired&&q.quote&&currentLiveQuote()?visibleLiveQuote({quote:q.quote}):null;
    present(adamLiveQuoteRows({...q,quote},phrase,priceText,timeLabel).join('\n'),quote?'ready':'blocked');return;
  }
  if(chartQuestion.candleStateAnswer){
    const q=chartQuestion.candleStateAnswer;
    if(q.scope!==adamDataTimingScope()){
      present(phrase('Chart context changed. Ask for the current candle state again.',
        'Grafik bağlamı değişti. Mumun durumunu tekrar sor.'),'notice');return;
    }
    present(q.rows.join('\n'),q.available?'ready':'blocked');return;
  }
  if(chartQuestion.dataTimingAnswer){
    const q=chartQuestion.dataTimingAnswer;
    if(q.scope!==adamDataTimingScope()){
      present(phrase('Chart context changed. Ask for the timing on this chart.',
        'Grafik bağlamı değişti. Veri zamanını bu grafik için tekrar sor.'),'notice');return;
    }
    present(adamDataTimingRows(q,phrase,timeLabel).join('\n'),q.readiness?.visible?'ready':'blocked');return;
  }
  if(chartQuestion.chartDataAnswer){
    const {symbol,interval,feed,viewAt,replayAt,offset,rows}=chartQuestion.chartDataAnswer;
    const same=symbol===currentSymbol()[0]&&interval===String(loadedInterval)&&feed===source&&
      viewAt===view&&replayAt===replayEnd&&offset===chartOffset;
    present(same?rows.join(' · '):phrase('Chart context changed. Ask again on this chart.',
      'Grafik bağlamı değişti. Bu grafikte tekrar iste.'),same?'ready':'notice');
    return;
  }
  if(chartQuestion.spiderResult){
    const {symbol,interval,feed,status}=chartQuestion.spiderResult;
    if(symbol!==currentSymbol()[0]||interval!==String(loadedInterval)||feed!==source){
      present(phrase('Chart context changed. Ask again on this chart.','Grafik bağlamı değişti. Bu grafikte tekrar iste.'));
    }else if(status==='drawn'){
      present(phrase('Spider drew on the active chart: ','Örümcek aktif grafikte çizdi: ') +
        symbol+' · '+interval+phrase('m.',' dk.'),'ready');
    }else{
      present(phrase('Spider did not draw: open a candle chart with closed candles and try again.',
        'Örümcek çizmedi. Kapanmış mumları olan bir piyasa grafiği açıp tekrar dene.'),'blocked');
    }
    return;
  }
  const { name, interval, choices, unknown, plot } = chartQuestion;
  if(chartQuestion.pairSummary){
    const data=currentAdamComparisonReport();
    if(!data||data.report!==chartQuestion.pairReport){
      present(researchBusy?phrase('The Workshop test is running; there is no finished comparison yet.',
        'Atölye testi sürüyor; henüz tamamlanmış karşılaştırma yok.'):
        researchCancelled?phrase('The last Workshop test was cancelled.','Son Atölye testi iptal edildi.'):
        phrase('No completed comparison matches the current Workshop settings.','Mevcut Atölye ayarlarına uyan tamamlanmış bir karşılaştırma yok.'));
      return;
    }
    const {rows,settings}=data;
    const line=leg=>[setupName(leg.mode),leg.total+phrase(' cases',' örnek'),leg.resolved+phrase(' resolved',' sonuçlanan'),
      !rows.small&&leg.meanNet!==null?phrase('Net mean: ','Net ortalama: ')+format(leg.meanNet)+'R':''].filter(Boolean).join(' · ');
    present([phrase('Later independent period · Existing result','Sonraki bağımsız dönem · Mevcut sonuç'),
      [settings.symbol,settings.source,settings.interval+phrase('m',' dk')].join(' · '),
      reviewCostSummary(settings.cost),line(rows.first),line(rows.second),
      phrase('Shared resolved windows: ','Ortak sonuçlanan pencere: ')+rows.shared,
      rows.small?phrase('Small sample; no winner or net mean shown.','Örneklem küçük; üstün yöntem veya net ortalama gösterilmiyor.'):'',
      phrase('R is measured against each setup’s initial stop distance, not account return. No new test was run.',
        'R, hesap getirisi değil, kurulumun başlangıç stop mesafesine göre ölçülür. Yeni test başlatılmadı.')].filter(Boolean).join('\n'));
    return;
  }
  if(chartQuestion.researchCompare){
    const stored=chartQuestion.researchCompare;
    chartReadingDock?.showResearchAction(null);
    if(stored==='prepared'){
      present(phrase('Comparison prepared in Workshop. No test has been started.','Karşılaştırma Atölye’de hazırlandı. Test başlatılmadı.'));return;
    }
    if(stored==='changed'){
      present(phrase('The comparison context changed. Request it again.','Karşılaştırmanın bağlamı değişti. İsteği tekrar gönder.'));return;
    }
    const current=currentAdamResearchPair(stored.request);
    if(!sameResearchPreview(stored.plan,current)){
      const code=stored.plan.kind;
      present(code==='primary-needed'?
        phrase('Select one of the requested methods as the active chart scenario first.','Önce istediğin iki yöntemden birini aktif grafik senaryosu olarak seç.'):
        code==='busy'?phrase('A Workshop test is already running.','Atölye’de başka bir test sürüyor.'):
        code==='unsupported'?phrase('Use two different methods supported by Workshop.','Atölye’nin desteklediği iki farklı yöntem seç.'):
        stored.plan.kind==='preview'?phrase('The comparison context changed. Request it again.','Karşılaştırmanın bağlamı değişti. İsteği tekrar gönder.'):
        phrase('No prepared historical sample matches this chart.','Bu grafiğe uygun hazırlanmış geçmiş mum örneği yok.'));
      return;
    }
    const job=prepareResearch(revealed());
    present([phrase('Two methods, same candles','İki yöntem, aynı mumlar'),
      setupName(current.primary)+' / '+setupName(current.secondary),
      [job.settings.symbol,job.settings.interval+phrase('m',' dk'),job.settings.source].join(' · '),
      Number.isSafeInteger(job.size?.candles)?job.size.candles+phrase(' candles',' mum')+' · '+job.settings.horizon+phrase(' candle outcome window',' mum sonuç penceresi'):'',
      reviewCostSummary(job.settings.cost),
      phrase('This only prepares the comparison; you start it separately.','Bu işlem karşılaştırmayı hazırlar; testi ayrıca sen başlatırsın.')].filter(Boolean).join('\n'));
    chartReadingDock?.showResearchAction(()=>applyAdamResearchPair(stored),stored.original);return;
  }
  if(chartQuestion.historySummary){
    const report=currentAdamReview();
    if(!report||report.scope!==chartQuestion.historyScope){
      present(phrase('No current historical summary matches this chart. Ask again after the chart is ready.',
        'Bu grafiğe uyan güncel bir geçmiş test özeti yok. Grafik hazır olduğunda tekrar sor.'));
      return;
    }
    const show=formatAdamReviewSummary({stats:report.stats,context:[currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · '),
      costs:reviewCostSummary(report.costs),horizon:report.costs.horizon,mode:setupName(report.mode),
      side:report.direction>0?phrase('Bullish','Yükseliş'):phrase('Bearish','Düşüş'),phrase,format});
    present(show,'notice');return;
  }
  if(chartQuestion.help){
    if(chartReadingDock?.workspace?.compact){
      present(phrase('ADAM 2.0 · Try these requests\n“Draw ICT and SMC” · “Where is the order block?”\n“Add EMA 9 / 21” · “Enable all indicators”\n“Undo” · “Redo” · “Trade setup”\n“EMA 9 21 backtest”',
        'ADAM 2.0 · Şunları deneyebilirsin\n“ICT ve SMC çiz” · “Orderblock nerede?”\n“EMA 9 ve 21 kur” · “Tüm indikatörleri kur”\n“Geri al” · “Yeniden yap” · “İşlem önerisi ver”\n“EMA 9 ve 21 backtest yap”'),
        'notice',null,adamHelpLines(phrase).join('\n\n'));return;
    }
    present([phrase('Try “draw ICT and SMC”, “zoom in”, “open journal”, or “use line chart”. After a confirmed setup, ask “grafikte çiz”.',
      '“ICT ve SMC çiz”, “grafiği yakınlaştır”, “günlüğü aç” veya “çizgi grafiğe geç” yazabilirsin. Teyitli planı gördüğünde “grafikte çiz” de.'),
      ...adamHelpLines(phrase)].join('\n\n'),'notice');
    return;
  }
  if(chartQuestion.intentGuard){
    const notices={
      'no-drawing':['No chart marks were added.','Grafiğe işaret eklemedim.'],
      'clarify-study':['What should I locate on this chart: a gap or a structure break?','Bu grafikte neyi arayayım: FVG mi, yapı kırılımı mı?'],
      execution:['Order actions are not available in this chat. No order was sent.','Bu sohbet emir işlemi yapmaz. Emir gönderilmedi.'],
      pine:['This chat cannot create or run Pine scripts.','Bu sohbet Pine kodu oluşturamaz veya çalıştıramaz.'],
      backtest:['Try “EMA 9 21 backtest”. For other studies open + → Historical test settings.',
        'Ortalama testi için “EMA 9 21 backtest” yaz. Diğer testler için + menüsünden geçmiş test ayarlarını aç.'],
      file:['Use + to attach the active chart or open a chart image for local review. Other files are not handled in chat.','+ menüsünden açık grafiğin görüntüsünü ekleyebilir ya da bir grafik görselini yerel incelemeye açabilirsin. Diğer dosyalar sohbetten işlenmez.'],
      voice:['Voice is not available in this chat.','Bu sohbette ses özelliği yok.'],
    };
    const notice=notices[chartQuestion.intentGuard];
    if(notice){present(phrase(...notice),'notice');return;}
  }
  if(chartQuestion.termExplanations?.length){
    present(chartQuestion.termExplanations.map(({name,tr,en})=>name+': '+phrase(en,tr)).join('\n\n'),'ready');
    return;
  }
  if(chartQuestion.breakChoice){present(phrase('Which should I mark: BOS or CHoCH?','Hangisini işaretleyeyim: BOS mu, CHoCH mu?'));return;}
  if(chartQuestion.studyAmbiguous){
    present(phrase('Which should I mark: the FVG or the structure break?','Hangisini işaretleyeyim: FVG’yi mi, yapı kırılımını mı?'));
    return;
  }
  if(chartQuestion.tradeStyleChoice){
    present(phrase('Which style do you want: scalp (5 min), day trade (1 h), or swing (4 h)?',
      'Hangisini uygulayayım: Scalp (5 dk), gün içi (1 saat) veya swing (4 saat)?'));return;
  }
  if(chartQuestion.tradeStyleConflict){
    present(phrase('The requested style and timeframe do not match. Choose just one; the chart was not changed.',
      'İşlem tarzı ve yazdığın zaman dilimi uyuşmuyor. Birini seç; grafik değiştirilmedi.'));return;
  }
  if(chartQuestion.tradeStyleReplay){
    present(phrase('Replay is open. Exit replay before requesting a live setup; the chart was not changed.',
      'Mum tekrarı açık. Güncel kurulum için önce tekrardan çık; grafik değiştirilmedi.'));return;
  }
  if(chartQuestion.scopeNotice){
    present(phrase('The chart was not changed for this request. Select the requested symbol or timeframe on the chart first.',
      'Bu istekte grafik değiştirilmedi. Önce istediğin sembolü veya zaman dilimini grafikten seç.'));
    return;
  }
  if(chartQuestion.pinnedSource!==undefined&&chartQuestion.pinnedSource!==source){
    present(phrase('The chart source changed. Ask again in the new context.','Grafik kaynağı değişti. Yeni bağlamda tekrar sor.'));
    return;
  }
  if (choices?.length) {
    present(phrase('Choose one symbol: ', 'Bir sembol seç: ') + choices.join(' · ') + '.','clarify');
    return;
  }
  if (unknown) {
    present(phrase('That pair is not in the catalog. No chart was changed.', 'Bu parite katalogda yok. Grafik değiştirilmedi.'));
    return;
  }
  if (!name) {
    present(phrase('Enter a known symbol such as EUR/JPY or XAU/USD.', 'EUR/JPY veya XAU/USD gibi listede yer alan bir sembol gir.'));
    return;
  }
  if((plot||chartQuestion.study||chartQuestion.tradeProfile||chartQuestion.imageMarketOrigin)&&name===currentSymbol()[0]&&view==='bars'&&state==='loading'){
    present(phrase('Loading closed candles…','Kapanmış mumlar yükleniyor…'),'working');
    return;
  }
  if (name !== currentSymbol()[0] || interval !== loadedInterval || view !== 'bars' || (source === 'CSV' && state === 'ready')) {
    present(chartQuestion.pinnedSource!==undefined?
      phrase('Chart context changed or is unavailable. Select a candle chart and ask again.',
        'Grafik bağlamı değişti veya kullanılamıyor. Bir mum grafiği seçip tekrar sor.'):
      phrase('Submit again to open the matching market feed.', 'Eşleşen piyasa grafiğini açmak için soruyu tekrar gönder.'));
    return;
  }
  if (state !== 'ready' || !analysis) {
    if(state==='error'&&feedIssue==='timeout'){present(phrase('Market data did not arrive in time. Try again.','Piyasa verisi zamanında gelmedi. Tekrar dene.'),'timeout');return;}
    const label=state==='loading'?phrase('Loading closed candles…','Kapanmış mumlar yükleniyor…'):
      state==='error'?phrase('Market data unavailable.','Piyasa verisine ulaşılamadı.'):
        phrase('There are too few candles to assess this chart.','Bu grafiği değerlendirmek için yeterli mum yok.');
    present(label,state==='loading'?'working':state==='error'?'error':'blocked');
    return;
  }
  if(chartQuestion.study){
    const visible=revealed();
    const mark=activeAdamStudyMark(visible);
    const fvg=chartQuestion.study==='fvg';
    const title=fvg?'FVG':chartQuestion.breakFilter??phrase('Structure break','Yapı kırılımı');
    if(!mark){
      if(chartQuestion.verifiedStudyOnly)chartQuestion.studyDrawing=null;
      const step=Number(interval)*60;
      const hasFvgWindow=step>0&&visible.some((bar,i)=>i>=2&&bar[0]-visible[i-1][0]===step&&visible[i-1][0]-visible[i-2][0]===step);
      if(fvg&&!hasFvgWindow){
        present(phrase('FVG requires at least three consecutive closed candles. This chart doesn’t have that data right now.',
          'FVG’yi kontrol etmek için en az üç ardışık kapanmış mum gerekiyor. Grafikte şu an bu veri yok.'),'blocked');return;
      }
      present(fvg?phrase('I didn’t find an FVG in the loaded closed candles.','Yüklenen kapanmış mumlarda FVG bulamadım.'):
        phrase('No matching mark in the loaded closed candles: ','Yüklenen kapanmış mumlarda eşleşen işaret yok: ')+title+'.','blocked');return;
    }
    if(chartQuestion.pinnedSource===undefined){
      chartQuestion.pinnedSource=source;chartQuestion.pinnedReplay=replayEnd;
    }
    if(chartQuestion.recordStudy){
      chartQuestion.recordStudy=false;
      const scope=adamStudyScope();
      if(scope&&adamContext.remember(scope,chartQuestion.study))chartReadingDock?.refresh();
    }
    const at=visible[fvg?mark[3]+2:mark[5]][0]+Number(interval)*60;
    const cadence=Number(interval)*60;
    const verifiedBreak=fvg?null:describeBreakEvidence(mark,visible,cadence);
    if(!fvg&&!Object.hasOwn(chartQuestion,'focusedBreakProof')){
      const openAt=visible[mark[5]]?.[0];
      const pin=pinAdamFocusedBreak(focusedBreakProofScope(openAt),openAt,verifiedBreak);
      // Only the first verified reading may supply the follow-up. A newly arrived mark cannot replace it.
      chartQuestion.focusedBreakProof=currentFocusedBreakProof(pin)?pin:null;
    }
    const gapProof=fvg?describeFvgEvidence(mark,visible,cadence):null;
    if(fvg&&!Object.hasOwn(chartQuestion,'focusedFvg')){
      chartQuestion.focusedFvg=gapProof?pinAdamFvgFollowup(adamFvgFollowupScope(visible),mark,visible,cadence):null;
    }
    if(chartQuestion.verifiedStudyOnly&&(fvg?!gapProof:!verifiedBreak)){
      chartQuestion.studyDrawing=null;
      present(phrase('The mark did not pass confirmation. Nothing was drawn.',
        'İşareti teyit edemedim. Grafiğe bir şey çizmedim.'),'blocked');return;
    }
    if(!Object.hasOwn(chartQuestion,'studyReference')){
      chartQuestion.studyReference=currentAdamChartDrawingProof(visible,mark,Boolean(fvg?gapProof:verifiedBreak));
    }
    if(chartQuestion.studyDrawing==='requested'){
      const q=chartQuestion;
      const asExample=(current,data)=>{
        if(q.verifiedStudyOnly&&(fvg?!describeFvgEvidence(current,data,cadence):!describeBreakEvidence(current,data,cadence)))return null;
        return structureExamples([current],data,cadence,0,data.length,Date.now()/1000)[0];
      };
      const example=asExample(mark,visible);
      if(!example||replayEnd!==null||source==='CSV'||!chartReadingDock?.isOpen()){
        q.studyDrawing=null;
        present(phrase('No verified mark was available for drawing on this chart.','Bu grafikte çizilecek teyitli bir işaret bulunamadı.'),'blocked');
        return;
      }
      q.studyDrawing='drawn';
      const end=visible.length-chartOffset;
      if(example.at>=end||example.start<end-chartWindow()){
        chartOffset=Math.max(0,visible.length-example.at-Math.max(3,Math.floor(chartWindow()/2)));
      }
      if(manualPriceRange&&(example.price>manualPriceRange.max||(example.low??example.price)<manualPriceRange.min))manualPriceRange=null;
      const stamp=JSON.stringify(example);
      q.drawnStudyMark=mark.slice();q.drawnStudyIdentity=guidedIdentity();
      startGuided({examples:[example],label:name+' · '+example.label,verify:()=>
        JSON.stringify(asExample(q.drawnStudyMark,revealed()))===stamp});
      return;
    }
    const level=priceText(mark[1]);
    const headline=fvg?phrase(
      'There is an FVG from '+priceText(mark[4])+' to '+level+'.',
      'FVG '+priceText(mark[4])+' – '+level+' aralığında.'):
      verifiedBreak?phrase(
        'Price broke '+(verifiedBreak.side==='up'?'above ':'below ')+level+' ('+verifiedBreak.kind+').',
        level+' seviyesinde '+(verifiedBreak.side==='up'?'yukarı':'aşağı')+' yönlü kırılım var ('+verifiedBreak.kind+').'):
      chartQuestion.breakFilter?phrase('There is a possible '+title+' at '+level+'.',level+' seviyesinde olası '+title+' var.'):
      phrase('There is a possible structure break at '+level+'.',
        level+' seviyesinde olası bir yapı kırılımı var.');
    const evidence=fvg?fvgEvidenceLabels(gapProof,phrase):
      verifiedBreak?[phrase('Closing price: ','Kapanış fiyatı: ')+priceText(verifiedBreak.close)]:
        [phrase('Consecutive closes could not be verified.','Ardışık kapanış teyit edilemedi.')];
    const teaching=chartReadingDock?.teachingEnabled()?
      explainAdamMark({study:chartQuestion.study,mark,fvg:gapProof,structure:verifiedBreak,phrase,priceText}):'';
    const context=[name,interval+phrase('m',' dk'),source].join(' · ');
    present([headline,[...evidence,(fvg||verifiedBreak?phrase('Candle close: ','Mum kapanışı: '):
      phrase('Candidate candle close: ','Aday mumun kapanışı: '))+timeLabel(at)].join('\n'),teaching,context].filter(Boolean).join('\n\n'),'ready');
    return;
  }
  const input=decisionInput??chartDecisionInput();
  const chartOnly=chartReadingDock?.isOpen()&&isExtraChartPeriod(interval)?
    observeChartOnlyPeriod({bars:revealed(),interval}):null;
  if(chartOnly?.kind==='ready'||chartOnly?.kind==='stale'){
    const periodLabel=Number(interval)%60===0?Number(interval)/60+phrase('h',' sa'):interval+phrase('m',' dk');
    const context=[name,periodLabel,source,phrase('Closed: ','Kapanış: ')+timeLabel(chartOnly.lastClose)].filter(Boolean).join(' · ');
    const past=chartOnly.kind==='stale'||input.readiness!=='latest';
    if(chartQuestion.intent==='levels'){
      present(phrase(
        'This timeframe has candles, but entry/target/stop analysis supports 5m, 1h and 4h. Select one of those periods on the chart.',
        'Bu grafikte kapanmış mum var. Giriş, hedef ve zarar durdurma hesabı 5 dk, 1 sa ve 4 sa dilimlerinde destekleniyor. Grafikte bu dilimlerden birini seç.'),
        'notice',null,context);return;
    }
    if(chartQuestion.intent==='timeframes'){
      const intervalName=chartOnly.period?(chartOnly.period/60)+phrase('h',' sa'):null;
      const line=!intervalName?phrase('A higher timeframe comparison is not configured for this chart.','Bu grafik için üst zaman dilimi karşılaştırması tanımlı değil.'):
        chartOnly.direction===null?phrase('I need three consecutive completed '+intervalName+' candles to compare.',
          'Karşılaştırmak için ardışık üç kapanmış '+intervalName+' mumu gerekiyor.'):
        intervalName+phrase(' candles: the last three closes are ',' mumunda son üç kapanış ')+
        (chartOnly.direction==='up'?phrase('rising','yükseliyor'):
          chartOnly.direction==='down'?phrase('falling','düşüyor'):phrase('mixed','karışık'))+'.';
      present(line+(past?phrase(' This is a past-data reading.',' Bu, eldeki geçmiş verinin özeti.'):''),'ready',null,
        [context,chartOnly.upperClose?phrase('Higher close: ','Üst dilim kapanışı: ')+timeLabel(chartOnly.upperClose):''].filter(Boolean).join(' · '));
      return;
    }
    if(chartQuestion.intent==='summary'){
      present(phrase('Last closed price: ','Son kapanış: ')+priceText(chartOnly.last[4])+'.'+
        (past?phrase(' This is a past-data reading.',' Bu, eldeki geçmiş verinin özeti.'):''),'ready',null,context);return;
    }
  }
  const shown=describeChartDecision(input,phrase);
  if(!shown||shown.data!=='ready'){
    const reason=shown?.text?.split(' · ')[0]??phrase('Current chart data is unavailable.','Güncel grafik verisi kullanılamıyor.');
    const label=chartQuestion.intent==='levels'?phrase(
      'I can’t verify entry, target or stop on this chart. ',
      'Bu grafikte giriş, hedef ve zarar durdurma seviyelerini doğrulayamıyorum. '):
      chartQuestion.intent==='timeframes'?phrase(
        'I can’t compare this chart with the higher timeframe yet. ',
        'Bu grafiği üst zaman dilimiyle henüz karşılaştıramıyorum. '):'';
    present(label+reason,'blocked');
    return;
  }
  const visibleBars=revealed();
  const last=visibleBars.at(-1);
  if(!last){
    const label=phrase('No closed candle to assess.','Değerlendirilecek kapanmış mum yok.');
    present(label,'blocked');
    return;
  }
  const summaryDetails=[];
  const stats = analysis;
  chartReadingDock?.recordVerified?.(phrase('Chart candle data read.','Grafikteki mum verisi okundu.'));
  const threshold = stats.atr * .25;
  const direction = stats.highShift > threshold && stats.lowShift > threshold ? phrase('Highs and lows are rising.', 'Tepeler ve dipler yükseliyor.') :
    stats.highShift < -threshold && stats.lowShift < -threshold ? phrase('Highs and lows are falling.', 'Tepeler ve dipler düşüyor.') :
      phrase('Price structure is mixed.', 'Fiyat yapısı karışık.');
  const parts = [];
  const context=[name+' · '+interval+phrase('m',' dk'),source,quoteBasis(name,source,phrase),phrase('Closed: ','Kapanış: ')+timeLabel(last[0]+Number(interval)*60)].filter(Boolean).join(' · ');
  if (chartQuestion.intent === 'pressure') {
    const bodies = visibleBars.slice(-12).map((bar) => bar[4] - bar[1]);
    const up = bodies.reduce((total, value) => total + Math.max(0, value), 0);
    const down = bodies.reduce((total, value) => total + Math.max(0, -value), 0);
    if (up + down > 0) {
      const share = Math.round(up / (up + down) * 100);
      parts.push(phrase('Body size over the last 12 closed candles', 'Son 12 kapanmış mumun gövde büyüklüğü') +
        ' · ' + phrase('Up ', 'Yükseliş ') + share + '% · ' + phrase('Down ', 'Düşüş ') + (100 - share) + '%.');
    }
    parts.push(direction);
  } else if (chartQuestion.intent === 'timeframes') {
    parts.push(direction);
    const higher = stats.higher;
    parts.push(higher ? stats.higherInterval + phrase('m structure ', ' dakikalık yapı ') +
      (higher.direction > 0 ? phrase('rising', 'yükselişte') : higher.direction < 0 ? phrase('falling', 'düşüşte') : phrase('mixed', 'karışık')) + '.' :
      phrase('Too few complete higher-timeframe candles.', 'Üst zaman dilimi için yeterli kapanmış mum yok.'));
  } else {
    parts.push(direction, phrase('Recent band ', 'Son fiyat bandı ') + priceText(stats.low) + '–' + priceText(stats.high) + '.');
    if(chartQuestion.intent==='summary'){
      const ranges=adamPreviousUtcRanges(visibleBars,interval);
      for(const [range,title] of [[ranges.day,phrase('Previous UTC day','Önceki UTC günü')],[ranges.week,phrase('Previous UTC week','Önceki UTC haftası')]]){
        const value=range?new Date(range.start*1000).toISOString().slice(0,10)+' · '+priceText(range.low)+' – '+priceText(range.high):
          phrase('Incomplete candle history','Mum geçmişi eksik');
        summaryDetails.push(title+' · '+value);
      }
      summaryDetails.push(phrase('Highs and lows across the two halves of the last '+stats.count+' closed candles were compared using 0.25 ATR. Historical ranges do not guarantee support or resistance.',
        'Son '+stats.count+' kapanmış mum ikiye ayrıldı. Tepeler ve dipler 0,25 ATR eşiğiyle karşılaştırıldı. Geçmiş aralıklar destek veya direnç garantisi vermez.'));
    }
  }
  if(chartQuestion.intent==='levels'&&!Object.hasOwn(chartQuestion,'spokenScenario')&&
     chartReadingDock?.workspace&&chartReadingDock.isOpen()){
    chartQuestion.spokenScenario=liveAdamScenarioProof(input,shown);
    if(chartQuestion.spokenScenario)chartReadingDock.recordVerified?.(phrase(
      'The chart scope, closed candle and level order were checked.',
      'Grafik bağlamı, kapanmış mum ve seviyelerin sırası kontrol edildi.'));
  }
  let verifyPlotFocus=null,detailRows=summaryDetails;
  if(chartQuestion.intent==='levels'){
    // The same expiry, costs and selected mode as the overlay; never reuse raw analysis targets.
    const raw=input.decision;
    const showLevels=['technical','supported','adaptive','managed'].includes(shown.entry);
    const blockedReason=shown.entry==='window'?'window':'checking';
    const decision=raw?.levels&&!showLevels?
      {...raw,reason:raw.kind==='adaptive'&&blockedReason==='window'?raw.reason:blockedReason,
        decisionReason:blockedReason,levels:null}:raw;
    const levelsText=decision?.kind==='adaptive'?adaptiveDisplayMessage(decision,{phrase,price:priceText}):
      chartEntryLine(decision,frozenTradePlan,{phrase,price:priceText});
    // The guard stays in the chart engine; only the chat presentation is shortened.
    if(decision?.kind==='adaptive'){
      detailRows.push(levelsText);
      if(decision.levels){
        const {entry,stop,target,management}=decision.levels;
        const intro=management?phrase('Existing setup · confirmed entry','Mevcut plan · teyitli giriş'):phrase('Confirmed entry','Teyitli giriş');
        parts.unshift(intro+' '+priceText(entry)+'\nTP '+priceText(target)+'\nSL '+priceText(stop)+'\n'+phrase('No order sent.','Emir gönderilmedi.'));
      }else{
        const reason=levelsText.replace(/^.*?:\s*/,'');
        if(decision.reason==='no-context'){
          parts.splice(0,parts.length,phrase('No confirmed entry. ','Teyitli giriş yok. ')+reason,
            phrase('Next check: verify the higher-timeframe candles on the same feed. No entry, TP or SL is set.',
              'Sonraki kontrol: Aynı kaynaktaki üst zaman dilimi mumları doğrulanmalı. Giriş, TP ve SL belirlenmedi.'));
        }else parts.unshift(phrase('No confirmed entry yet: ','Şu an teyitli giriş yok: ')+reason);
      }
    }else parts.unshift(decision?.levels?levelsText.replace(/ · (?=(?:TP|SL) )/g,'\n'):levelsText);
    if(plot){
      const scope=adamPlotScope(name,interval,source);
      const verdict=adamPlotVerdict({scope,status:shown.entry,levels:decision?.levels,projection:currentScenarioWeave});
      if(verdict==='visible'){
        parts.push(phrase('Entry, TP and SL are marked on the chart. No order was sent.',
          'Giriş, TP ve SL grafikte işaretli. Emir gönderilmedi.'));
        const followupProof=chartQuestion.reuseScenario?chartQuestion.spokenScenario:null;
        verifyPlotFocus=()=>{
          const latest=chartDecisionInput(),status=describeChartDecision(latest,phrase);
          return (!followupProof||adamScenarioProofResult(followupProof,liveAdamScenarioProof(latest,status))==='same')&&
            view==='bars'&&state==='ready'&&replayEnd===null&&status?.data==='ready'&&
            adamPlotScope(currentSymbol()[0],loadedInterval,source)===scope&&
            adamPlotVerdict({scope,status:status.entry,levels:latest.decision?.levels,projection:currentScenarioWeave})==='visible';
        };
        if(afterDraw&&chartQuestion.focusWhenReady&&chartReadingDock?.workspace&&chartReadingDock.isOpen()&&verifyPlotFocus()){
          const {key,levels}=currentScenarioWeave;
          const plan={scope,key,levels:{...levels}};
          const label=name+' · '+(levels.target>levels.entry?'LONG':'SHORT')+' · '+phrase('Entry, SL, TP','Giriş, SL, TP');
          startGuided({plan,label,verify:()=>sameSetup(plan,currentScenarioWeave)&&verifyPlotFocus()});return;
        }
      }else if(verdict==='watch-only'&&!showLevels){
        if(afterDraw&&chartQuestion.focusWhenReady&&chartReadingDock?.workspace&&chartReadingDock.isOpen()&&Number.isFinite(currentScenarioWeave.trigger)){
          const watch={key:currentScenarioWeave.key,price:currentScenarioWeave.trigger};
          startGuided({watch,label:name+phrase(' · Watch level only',' · Yalnızca izleme seviyesi'),
            verify:()=>currentScenarioWeave?.scope===scope&&currentScenarioWeave.key===watch.key&&
              currentScenarioWeave.trigger===watch.price&&!currentScenarioWeave.levels});return;
        }
        parts.push(phrase('Only the watch level is marked while confirmation is pending.',
          'Teyit beklenirken grafikte yalnız Çatı/Zemin izleme seviyesi işaretli.'));
      }else if(verdict==='outside'){
        parts.push(phrase('Some levels are outside the current chart view. No complete setup was drawn in view.',
          'Bazı seviyeler mevcut grafik ölçeğinin dışında. Tam planın çizildiği doğrulanmadı.'));
      }else{
        parts.push(phrase('No complete setup was drawn.',
          'Grafiğe tam işlem planı çizilmedi.'));
      }
    }
  }else if(shown.entry==='checking')parts.push(shown.text);
  const profileContext=chartQuestion.tradeProfile?phrase(...chartQuestion.tradeProfile.labels):null;
  const originContext=chartQuestion.imageMarketOrigin?
    phrase('Checked on the market chart, not the screenshot.','Görselde değil, açılan piyasa grafiğinde kontrol edildi.'):null;
  const compact=chartReadingDock?.isOpen()&&chartReadingDock.workspace?.compact;
  if(compact&&chartQuestion.intent==='levels'){
    const original=parts[0];
    const planText=shortSetup({entry:shown.entry,decision:input.decision,original,phrase,priceText});
    detailRows.push(...parts.slice(1,3));
    if(planText!==original&&!detailRows.includes(original))detailRows.push(original);
    if(chartQuestion.explainSetup){
      const evidence=[...new Set(parts.slice(1,3).filter(line=>line&&!planText.includes(line)))];
      parts.splice(0,3,planText,...evidence);
    }else parts.splice(0,3,planText);
  }
  const useDetails=Boolean(compact)||chartQuestion.intent==='levels'&&chartReadingDock?.isOpen();
  if(!useDetails&&chartQuestion.intent==='summary')parts.push(...summaryDetails);
  if(useDetails)detailRows.unshift(context);
  present([profileContext,...parts.filter(Boolean),useDetails?null:context,originContext].filter(Boolean).join(useDetails?'\n':'\n\n'),
    'ready',verifyPlotFocus,detailRows.filter(Boolean).join('\n'));

}

function explicitAdamChartDrawing(input){
  const normal=String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/gu,' ').trim();
  if(/\b(?:cizme\w*|isaretleme\w*|gosterme\w*|kaldir|sil|dont|without)\b|\bdo not\b/u.test(normal))return false;
  return /\b(?:ciz|cizer|cizsin|isaretle|isaretler|draw|plot|annotate)\b/u.test(normal);
}
function isAdamChartPlot(key,tokens){
  if(tokens.some(part=>/^(?:cizme|isaretleme|gosterme|dont|without)/.test(part))||
    /(?:donot(?:draw|plot)|dont(?:draw|plot)|nochart)/.test(key))return false;
  const levels=/islemoner|tradeidea|tradeplan|hedef|giris|target|entry|stop|takeprofit|zarardurdur/.test(key)||
    tokens.some(part=>part==='tp'||part==='sl');
  return levels&&(/grafi(?:kte|ge|gi)(?:\w{0,24})(?:ciz|isaretle)|plot(?:on)?(?:the)?chart|draw(?:on)?(?:the)?chart/.test(key)||
    (tokens.some(part=>part==='grafikte'||part==='grafige')&&tokens.some(part=>part.startsWith('ciz')||part.startsWith('isaretle'))));
}
function adamExplicitInterval(input){
  return /\b(?:scalp|m5|5\s*(?:m|dk|min|dakika(?:da|l[ıi]k)?))\b/i.test(input) ? '5' :
    /\b(?:swing|h4|4\s*(?:h|sa|saat(?:te|lik)?))\b/i.test(input) ? '240' :
      /\b(?:h1|1\s*(?:h|sa|saat(?:te|lik)?)|day trade)\b/i.test(input) ? '60' : null;
}
function getAdamPlanEvidence(input,study){
  if(view!=='bars'||state!=='ready'||!analysis||!loadedInterval||!source||source==='CSV')return null;
  const visible=revealed();
  const marks=filterAdamBreakMarks(analysis.marks,study==='breaks'?adamBreakFilter(input):null);
  const note=adamPlanEvidence(pickAdamStudyMark(marks,study,visible),visible,Number(loadedInterval));
  if(!note)return null;
  return {note,summary:(note.kind==='fvg'?'FVG '+priceText(note.lower)+' – '+priceText(note.upper):
    note.label+' '+priceText(note.level))+' · '+phrase('Candle close: ','Mum kapanışı: ')+timeLabel(note.closedAt)};
}
const adamChartSymbolShortcuts=Object.freeze({btc:'BTC/USD',xbt:'BTC/USD',bitcoin:'BTC/USD',eth:'ETH/USD',
  ethereum:'ETH/USD',sol:'SOL/USD',solana:'SOL/USD',altin:'XAU/USD',altina:'XAU/USD',gold:'XAU/USD',
  'altinin dolar':'XAU/USD','altinin usd':'XAU/USD','dolar cinsinden altin':'XAU/USD','usd cinsinden altin':'XAU/USD',
  'altinin euro':'XAU/EUR','altinin eur':'XAU/EUR','euro cinsinden altin':'XAU/EUR','eur cinsinden altin':'XAU/EUR',
  'gumusun dolar':'XAG/USD','gumusun usd':'XAG/USD','dolar cinsinden gumus':'XAG/USD','usd cinsinden gumus':'XAG/USD',
  'gumusun euro':'XAG/EUR','gumusun eur':'XAG/EUR','euro cinsinden gumus':'XAG/EUR','eur cinsinden gumus':'XAG/EUR',
  'altinin sterlin':'XAU/GBP','altinin gbp':'XAU/GBP','sterlin cinsinden altin':'XAU/GBP','gbp cinsinden altin':'XAU/GBP',
  'altinin avustralya dolari':'XAU/AUD','altinin aud':'XAU/AUD','avustralya dolari cinsinden altin':'XAU/AUD','aud cinsinden altin':'XAU/AUD',
  'gumusun sterlin':'XAG/GBP','gumusun gbp':'XAG/GBP','sterlin cinsinden gumus':'XAG/GBP','gbp cinsinden gumus':'XAG/GBP',
  'gumusun avustralya dolari':'XAG/AUD','gumusun aud':'XAG/AUD','avustralya dolari cinsinden gumus':'XAG/AUD','aud cinsinden gumus':'XAG/AUD',
  'gumusun yen':'XAG/JPY','gumusun japon yeni':'XAG/JPY','gumusun jpy':'XAG/JPY','yen cinsinden gumus':'XAG/JPY','japon yeni cinsinden gumus':'XAG/JPY','jpy cinsinden gumus':'XAG/JPY'});
function readAdamMarketSwitch(input){
  return readAdamSymbolSwitch(input,target=>{
    const shortcut=Object.hasOwn(adamChartSymbolShortcuts,target)?adamChartSymbolShortcuts[target]:null;
    if(shortcut){
      const item=instrumentsByName.get(shortcut);
      return {instrument:item??null,choices:item?[{...item,aliases:[...(item.aliases??[]),target]}]:[]};
    }
    if(/^(?:bakir|copper)$/.test(target)){
      const choices=['COPPERUSDT','XCU/USD'].map(name=>instrumentsByName.get(name)).filter(Boolean)
        .map(item=>({...item,aliases:[...item.aliases,target]}));
      return {instrument:choices.length===1?choices[0]:null,choices};
    }
    return resolveChartQuestion(target,instruments);
  });
}
function adamMetalCatalogAnswer(base){
  const codes=[...instrumentsByName.keys()].filter(name=>/^(?:XAU|XAG)\/[A-Z]{3}$/.test(name)&&name.startsWith(base+'/'));
  const metal=base==='XAU'?phrase('Gold','Altın'):phrase('Silver','Gümüş');
  return codes.length?metal+phrase(' pairs in the chart catalog: ', ' pariteleri (grafik kataloğu): ')+codes.join(' · ')+
    phrase('. I did not check data availability.', '. Veri durumunu kontrol etmedim.'):
    phrase('No '+metal.toLowerCase()+' pairs are listed in the chart catalog.','Grafik kataloğunda '+metal.toLocaleLowerCase('tr')+' paritesi yok.');
}
function adamSymbolSwitchContext(){
  return {symbol:currentSymbol()[0],interval:String(loadedInterval),type:chartType,layerKey:JSON.stringify([...enabled].sort()),
    view,replay:replayEnd,state,source,candles:bars.length};
}
function readAdamPeriodSwitch(input,{allowTransition=false}={}){
  const liveIntervals=[...byId('lens').options].filter(option=>!option.disabled)
    .map(option=>String(option.value)).filter(isChartMarketPeriod);
  return readAdamExplicitChartPeriod(input,{resolveSymbol:readAdamMarketSwitch,liveIntervals,allowTransition});
}
function currentAdamFvgReference(){
  return chartQuestion?.focusedFvg??chartQuestion?.fvgFollowup?.pin??null;
}
function hasAdamBreakReference(){
  return Boolean(chartQuestion?.focusedBreakProof??chartQuestion?.breakExplanation?.focused??
    chartQuestion?.breakPick?.pin??chartQuestion?.breakExplanation?.pin);
}
function getAdamDraftIntent(input){
  if(readIndicatorDialogue(input,Boolean(chartQuestion?.indicatorDialogue))||readAdamListedFvgFirstTouch(input))return {needsChart:false,explicitMarket:null};
  const notAChartAction={needsChart:false,explicitMarket:null};
  if(readAdamMetalCatalog(input)||isAdamScopedCandleField(readAdamClosedCandleIntent(input)))return notAChartAction;
  if(readAdamDrawingOwnership(input,normalizeAdam)||isAdamCandleStateQuestion(input)||readAdamDataTimingQuestion(input)||chartQuestion?.candleComparisonChoice&&readAdamCandleComparisonChoice(input)||isAdamCandleComparisonQuery(input)||readAdamBreakConfirmation(input)||readAdamReadOnlyStudy(input)||readAdamRemovalQualifier(input)||isAdamLayerStatusFollowup(input)||readAdamLayerCheckSequence(input)||isAdamCustomSetupQuestion(input)||readAdamLayerStatus(input)||isAdamChartIdentityQuestion(input)||isAdamLiveQuoteQuestion(input)||hasSplitAdamNegation(input)||readAdamCommandExplanation(input)||
     refersToAdamChartTopic(input)&&explicitAdamChartDrawing(input))return notAChartAction;
  if(['appearance-status','appearance-differences','appearance-color-status','appearance-default-status','appearance-color-help','appearance-zone-options','appearance-reset-explain','appearance-default-one','axis-label-size-step','axis-label-size-limits','appearance-reset-preview','appearance-reset-confirm','chart-reset-explain','drawing-tool-help','manual-drawing-lock-status','manual-drawing-hidden-status','drawing-tool-catalog','drawing-tool-named-help','drawing-tool-compare','drawing-tool-status','drawing-tool-selected-help','drawing-tool-select-check','drawing-pending-points','drawing-pending-undo','drawing-tool-cancel','drawing-tool-diagnosis','pin-current-status','pin-named-status','watch-inventory','replay-speed-status','replay-speed-set','replay-speed-options','replay-help','replay-start-diagnosis','replay-cursor-status','replay-back-limit','replay-status','replay-pause-check','price-scale-status','price-scale-check','price-axis-range','chart-price-axis-set','chart-price-axis-set-invalid','chart-retry','chart-retry-denied','chart-retry-status','auto-refresh-status','side-panel-status','side-panel-close','side-panel-close-denied','auto-refresh-set','auto-refresh-denied','visible-candle-count','visible-candle-range','window-candle-extrema','chart-window-time-gaps','latest-closed-display-time','recent-closed-candle-list','closed-candle-utc','closed-candle-utc-diagnosis','closed-candle-utc-format','closed-candle-utc-pan','closed-candle-utc-range','closed-candle-utc-summary','closed-candle-utc-gaps','closed-candle-anchored-summary','closed-candle-range-format','closed-candle-range-order','loaded-candle-count','loaded-candle-range','loaded-candle-time-gaps','chart-oldest-loaded','chart-newest-loaded','chart-relative-pan','chart-window-offset','chart-window-capacity','chart-horizontal-reset','chart-horizontal-set','chart-horizontal-limits','paired-chart-status','paired-chart-diagnosis','paired-chart-count','paired-chart-close','paired-chart-sources','paired-chart-alignment','chart-load-status','selected-interval-status','selected-interval-source','chart-reading-help','interval-route-inventory','chart-type-status','chart-type-check'].includes(readWorkspaceAction(input)?.id))return notAChartAction;
  if(isAdamAnchorFailureQuestion(input)||isAdamAnchorVisibilityQuestion(input)||isAdamAnchorDetailQuestion(input)||isAdamDrawingKeepAmbiguous(input)||readAdamOwnAnchorVisibilityEdit(input))return notAChartAction;
  if(readAdamImageMarketAction(input)||readAdamSavedDrawingIntent(input,normalizeAdam)||readAdamAnchorDrawing(input)||readAdamCandleCsvIntent(input,normalizeAdam))return notAChartAction;
  if(readScanSymbolCoverage(input)||asksAdamScanCoverage(input)||readAdamMarketCompare(input)||readAdamScanOrWorkspace(input)||readAdamPeriodSwitch(input,{allowTransition:true})||readAdamMarketSwitch(input))return notAChartAction;
  if(isAdamClearChart(input)||readAdamOverlayRemoval(input)||readAdamChartObjectRemoval(input)||readAdamChartClarification(input))return notAChartAction;
  if(readAdamWatchLevelIntent(input)||readAdamChartObject(input))return {needsChart:true,explicitMarket:null};
  const style=readAdamTradeStyle(input);
  if(style){
    const requests=resolveChartQuestion(input,instruments);
    return style.kind==='style'?{needsChart:true,explicitMarket:requests.instrument?.name??null}:notAChartAction;
  }
  const alarmModeReply=chartQuestion?.alertPreview?.result?.kind==='needs-mode'?readAdamAlertModeReply(input):null;
  if((chartQuestion?.smaChoice&&readSmaChoice(input))||readAdamLayerCommand(input)||isAdamLayerInventory(input)||isAdamStatEvidence(input)||readScopedAdamStatistic(input,instruments)||isAdamClosedCandleReading(input)||isAdamAlertStatus(input)||isAdamAlarmDiagnosis(input)||isAdamScopedMemoryRead(input)||readScopedAdamAlertDraft(input,instruments)||(alarmModeReply&&alarmModeReply!=='cancel')||readAdamSmaQuestion(input)||readSmaCrossQuestion(input)||readAdamRsiAtrQuestion(input)||isAdamEntryDiagnosis(input)||readAdamChannelAttempts(input)||isAdamChannelSummary(input)||isAdamChartDataQuestion(input)||readAdamFvgFollowup(input,{hasFocus:Boolean(currentAdamFvgReference())})||readFvgInventory(input)||readAdamBreakInventory(input)||readAdamBreakRow(input)||readAdamBreakExplanation(input,{hasFocus:hasAdamBreakReference()})||isAdamResearchPreflight(input))return {needsChart:true,explicitMarket:null};
  if(parseFvgRowSelection(input))return {needsChart:true,explicitMarket:null};
  if(isMultiFvgRequest(input)||isFvgRowWording(input)||isAdamMultiBreakInventory(input))return notAChartAction;
  if(isAdamHelp(input)||adamTermExplanations(input).length||guardedAdamIntent(input,{previousStudy:'defer-reference'}))return notAChartAction;
  const {instrument,choices,unknown}=resolveChartQuestion(input,instruments);
  if(!instrument&&(unknown||choices.length))return notAChartAction;
  const named=instrument&&!unknown&&choices.length===1?instrument.name:null;
  const marks=adamChartStudy(input,'fvg',instrument);
  const explicitStudy=adamChartStudy(input,null,instrument);
  const planKind=explicitStudy==='fvg'||(explicitStudy==='breaks'&&adamBreakFilter(input)!=='choose')?explicitStudy:null;
  const key=marketSearchKey(input),tokens=input.split(/[^\p{L}\p{N}]+/u).map(marketSearchKey);
  const planDrawing=!/cizme|donot|dont|isaretleme/.test(key)&&isAdamChartPlot(key,tokens);
  return {explicitMarket:named,planKind,explicitInterval:planKind?adamExplicitInterval(input):null,needsChart:marks==='fvg'||marks==='breaks'||isAdamSpiderDraw(input)||planDrawing};
}

// A continuation may run only for the chart which supplied its evidence.
function adamDialogueOwner(){
  return JSON.stringify([chartTabOwner(),source,chartBroker,chartOffset,spotlight,layerSnapshot()]);
}
async function preflightAdamChart(scope,signal,canApply){
  const before=adamDialogueOwner();
  if(!canUseChartTabs()||!chartTabTarget(scope))return 'failed';
  if(!canApply()||signal.aborted)return 'changed';
  if(currentSymbol()[0]===scope.symbol&&String(loadedInterval)===scope.interval)
    return adamVerifiedTarget(scope)?'ready':'failed';
  const packet=await readChartTab(scope,signal);
  if(signal.aborted||!canApply()||before!==adamDialogueOwner()||!canUseChartTabs())return 'changed';
  if(packet.kind!=='ready')return 'failed';
  if(!installChartTab(packet,scope))return 'failed';
  return adamVerifiedTarget(scope)&&bars===packet.bars?'ready':'failed';
}
function adamVerifiedTarget(scope){
  const here=adamStudyScope();
  const target=chartTabTarget(scope);
  return Boolean(here&&target&&canUseChartTabs()&&here.symbol===scope.symbol&&
    here.interval===scope.interval&&chartType===scope.type&&here.source===(target.symbol[1]?'Kraken':'biquote')&&
    adamChainProof());
}
function adamChainProof(){
  const here=adamStudyScope(),last=bars.at(-1),cadence=Number(loadedInterval)*60;
  if(!here||feedWarning||String(byId('lens').value)!==here.interval||
     !Number.isFinite(cadence)||cadence<=0||!Array.isArray(last)||last.length<5||
     !last.slice(0,5).every(Number.isFinite)||last[0]+cadence>Date.now()/1000||
     last[2]<Math.max(last[1],last[3],last[4])||last[3]>Math.min(last[1],last[4]))return null;
  return JSON.stringify([chartTabOwner(),source,chartBroker,chartOffset,marketRevision,last.slice(0,5)]);
}
function readAdamDialogue(raw){
  const snap=layerSnapshot(),scene=guided.get();
  const overlay=scene?.identity===guidedIdentity()&&scene?.owner===chartQuestion?scene?.owner?.studyOverlay:null;
  const plan=Boolean(snap.key&&chartQuestion?.intent==='levels'&&chartQuestion.name===currentSymbol()[0]&&
    String(chartQuestion.interval)===String(loadedInterval)&&chartQuestion.pinnedSource===source);
  const lastEdit=snap.key&&layerMostRecent&&lastAdamEdit?.snapshot===JSON.stringify(snap)?lastAdamEdit.action:null;
  const comparison=snap.key&&chartQuestion?.averageScope===snap.key?chartQuestion?.comparison:null;
  const previous=chartQuestion?.averageScope===snap.key?chartQuestion?.studyRequest:null;
  const custom=snap.custom?.type==='BB'?null:snap.custom;
  const resolveMarket=part=>readAdamPeriodSwitch(part)??readAdamMarketSwitch(part);
  const dialog=interpretDialogue(raw,{custom,overlay,lastEdit,plan,comparison},resolveMarket);
  if(['negated','explain-command'].includes(dialog.issue)||dialog.issue==='context'&&dialog.referenceChoices?.length>1)return dialog;
  if(dialog.steps?.some(step=>step.kind==='chartStudy'||step.kind==='closedCandle'||step.kind==='conditionalBreak'))return dialog;
  const five=readFive(raw,{previous,canUndo:!!snap.key&&chartQuestion?.batchSignature===JSON.stringify(snap)&&indicatorEditState().undo,
    resolveMarket});
  if(five)return five;
  if(previous&&/^(?:bunu|onu|bunlari) (?:kaldir|sil|ciz|ekle|test et)$/.test(normalizeAdam(raw)))return {issue:'context'};
  const history=chartQuestion?.historicalRange;
  if(history&&/^(?:bunu|onu|bunlari|ikisini)(?: grafikte| grafige)? (?:ciz|isaretle|goster|ekle)$/.test(normalizeAdam(raw))){
    if(history.identity!==guidedIdentity())return {issue:'context'};
    return {steps:[{...history.request,plot:true}]};
  }
  if(history&&/^(?:bunu|onu|bunlari|ikisini)(?: grafikten)? (?:sil|kaldir|temizle)$/.test(normalizeAdam(raw))){
    if(scene?.owner!==chartQuestion||history.identity!==guidedIdentity())return {issue:'context'};
    return {text:'çizdiklerini sil'};
  }
  if(dialog.steps?.some(step=>step.kind==='levels')&&dialog.target?.interval&&
     !['5','60','240'].includes(dialog.target.interval))return {issue:'scenarioPeriod'};
  const drawSuffix=/\b(?:ver|sun|goster) ve (?:grafikte |grafige )?(?:ciz|isaretle)$/.test(normalizeAdam(raw));
  if(!dialog.text&&!(dialog.issue&&drawSuffix))return dialog;
  return readMarketTask(dialog.text??raw,{resolve:input=>resolveChartQuestion(input,instruments),period:readAdamPeriodSwitch,shortcut:readAdamMarketSwitch,
    scope:{symbol:currentSymbol()[0],interval:loadedInterval}})??dialog;
}
function adamDataTimingScope(){
  return JSON.stringify([chartTabOwner(),source,chartBroker,chartOffset,Boolean(pairWorkspace?.isOpen()),String(byId('lens')?.value)]);
}
function answerAdamCandleState(){
  const interval=String(loadedInterval),scope=adamDataTimingScope(),now=Date.now()/1000;
  const readable=view==='bars'&&source&&!pairWorkspace?.isOpen()&&interval&&interval===String(byId('lens')?.value);
  const readiness=readable?chartReadinessEvidence({last:bars[visibleCandleEnd()-1]?.[0],minutes:Number(interval),showSource:true}):null;
  const forming=readiness?.kind==='latest'?currentOpenCandle():null;
  const openAt=forming?.[0],expectedClose=Number.isFinite(openAt)?openAt+Number(interval)*60:null;
  const open=Number.isSafeInteger(openAt)&&openAt>0&&openAt<=now&&Number.isSafeInteger(expectedClose)&&expectedClose>now;
  const rows=formatAdamCandleState({readiness,openAt:open?openAt:null,expectedClose},phrase,timeLabel);
  chartQuestion={candleStateAnswer:{scope,available:Boolean(readiness?.visible),
    rows:[readable?[currentSymbol()[0],interval+phrase('m',' dk'),source].join(' · '):null,
      ...rows,phrase('Checked: ','Kontrol: ')+timeLabel(now)].filter(Boolean)}};
  renderChartAnswer();
}
function answerAdamDataTiming(){
  const symbol=currentSymbol()[0],interval=String(loadedInterval),scope=adamDataTimingScope();
  const singleChart=view==='bars'&&!pairWorkspace?.isOpen()&&interval===String(byId('lens')?.value);
  const quote=singleChart?currentLiveQuote():null;
  const readiness=singleChart?chartReadinessEvidence({last:bars[visibleCandleEnd()-1]?.[0],minutes:Number(interval),showSource:true,tick:quote}):null;
  chartQuestion={dataTimingAnswer:{scope,symbol,interval,readiness,quoteTime:quote?quote.timestamp/1000:null,
    checkedAt:timeLabel(Date.now()/1000)}};
  renderChartAnswer();
}
function currentAdamChartIdentity(){
  const owner=chartTabOwner();
  if(pairWorkspace?.isOpen())return {kind:'paired',owner};
  const symbol=currentSymbol()[0],interval=String(loadedInterval);
  if(view!=='bars'||state!=='ready'||!bars.length||!symbol||!source||!/^\d+$/.test(interval)||
    Number(interval)<=0||!Number.isSafeInteger(Number(interval))||String(byId('lens').value)!==interval)
    return {kind:'unavailable',owner};
  return {kind:'chart',owner,symbol,interval,feed:source,replay:replayEnd!==null};
}
function adamCandlePairChoiceKey(){
  const interval=String(loadedInterval),end=visibleCandleEnd();
  const row=bars[end-1],prior=bars[end-2];
  if(view!=='bars'||state!=='ready'||!source||pairWorkspace?.isOpen()||String(byId('lens')?.value)!==interval)return null;
  const display=chartReadinessEvidence({last:row?.[0],minutes:Number(interval),showSource:true});
  const pair=compareAdamClosedCandles(row,prior,{interval,verifiedClosedAt:display.lastClosed,now:Date.now()/1000});
  return pair?JSON.stringify([chartTabOwner(),source,chartBroker,chartOffset,display.kind,pair]):null;
}
function answerAdamClosedCandle(actionReceipt='',detail='ohlc'){
  const scopedField=detail==='ohlc'||isAdamScopedCandleField(detail);
  if(scopedField&&(view!=='bars'||state!=='ready'||!['Kraken','biquote','CSV'].includes(source)||
      pairWorkspace?.isOpen()||String(byId('lens')?.value)!==String(loadedInterval))){
    replyAdam(detail==='volume'?phrase('I could not verify a closed candle for a volume check in this view.',
      'Bu görünümde hacim için kapanmış bir mumu doğrulayamadım.'):
      phrase('There is no verified closed candle in this view.','Bu görünümde doğrulanmış kapanmış mum yok.'));return;
  }

  if(detail==='measure'){
    const pending=adamCandlePairChoiceKey();
    if(!pending){
      replyAdam(phrase('This view does not have two verified consecutive closed candles.',
        'Bu görünümde doğrulanmış iki ardışık kapanmış mum yok.'));return;
    }
    chartQuestion={candleComparisonChoice:pending,workspaceReply:phrase(
      'Body or full range? Reply “body” or “range”.',
      'Gövdeyi mi, fitiller dahil aralığı mı karşılaştırayım? “Gövde” veya “aralık” yaz.')};
    renderChartAnswer();return;
  }
  const symbol=currentSymbol()[0],interval=String(loadedInterval),end=visibleCandleEnd(),row=bars[end-1];
  const display=chartReadinessEvidence({last:row?.[0],minutes:Number(interval),showSource:true});
  const ctx={interval,verifiedClosedAt:display.lastClosed,now:Date.now()/1000};
  const comparison=['body','range','opening-gap'].includes(detail),prior=bars[end-2];
  const price=detail==='opening-gap'?value=>priceText(value,symbol,Math.max(Math.abs(row?.[1]),Math.abs(prior?.[4]))):priceText;
  const opts={phrase,price,time:timeLabel,detail};
  const rows=comparison?formatAdamClosedCandleComparison(compareAdamClosedCandles(row,prior,ctx),opts):
    formatAdamClosedCandle(readAdamClosedCandle(row,ctx),opts);
  const feedName=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
  chartQuestion={actionReceipt,closedCandleReading:{symbol,interval,feed:source,view,replay:replayEnd,offset:chartOffset,
    row:JSON.stringify(row?.slice(0,5)??null),fieldOwner:scopedField?chartTabOwner():null,comparison,prior:comparison?JSON.stringify(prior?.slice(0,5)??null):null,
    kind:display.kind,headline:[feedName,display.headline].filter(Boolean).join(' · '),rows:feedName?rows:null}};
  renderChartAnswer();
}
function runAdamDialogue(dialogue){
  if(dialogue.issue){
    if(dialogue.issue==='explain-command'){
      if(dialogue.explanation==='remove-drawing'){
        replyAdam(phrase('“Clear your drawings” removes ADAM’s own marks from the current chart, not your manual drawings. I did not remove anything.',
          '“Çizdiklerini sil” açık grafikten yalnızca ADAM’ın işaretlerini kaldırır. Kendi çizimlerin kalır. Şu anda hiçbir şeyi kaldırmadım.'));
      }else{
        replyAdam(phrase('I read that as a question about a command, not a request to run it. Nothing changed.',
          'Bunu komutu çalıştırma isteği değil, komut hakkında bir soru olarak anladım. Hiçbir şeyi değiştirmedim.'));
      }
      return;
    }
    if(dialogue.issue==='context'&&dialogue.referenceChoices?.length>1){
      const labels={plan:phrase('trade scenario','işlem senaryosu'),drawing:phrase('ADAM drawing','ADAM çizimi'),
        layer:phrase('last indicator change','son gösterge değişikliği'),custom:phrase('custom indicator','özel gösterge')};
      const options=dialogue.referenceChoices.map(key=>labels[key]).filter(Boolean).join(' / ');
      replyAdam(phrase('Which one should I remove? Nothing changed.','Hangisini kaldırayım? Hiçbir şeyi değiştirmedim.'),options);
      return;
    }
    const notes={
      mix:phrase('I could not combine those changes. Try one custom study plus named layers.',
        'Değişiklikleri birleştiremedim. Bir özel gösterge ve istediğin hazır katmanları seç.'),
      streak:phrase('Use a run of 1–10 candles.','1 ile 10 arasında bir mum sayısı seç.'),
      studyPlot:phrase('Select the study below the answer. For a price overlay ask “Draw Bollinger 20”.',
        'Gösterge grafikleri yanıtın altında. Fiyat grafiğine eklemek için “Bollinger 20 çiz” yaz.'),
      preserve:phrase('I kept the chart unchanged.','Grafiği değiştirmedim.'),
      'removal-withdrawn':phrase('You withdrew the removal request. Nothing was removed.',
        'Kaldırma isteğinden vazgeçtin. Hiçbir şeyi kaldırmadım.'),
      'removal-conditional':phrase('I did not remove anything or queue the conditional instruction.',
        'Koşula bağlı kaldırma isteğini uygulamadım veya sıraya almadım. Hiçbir şeyi kaldırmadım.'),
      negated:phrase('I read that as a request not to act. Nothing changed.','Bunu işlem yapmama isteği olarak anladım. Hiçbir şeyi değiştirmedim.'),
      interval:phrase('Choose one supported timeframe.','Tek bir geçerli zaman dilimi seç.'),
      scenarioPeriod:phrase('Entry, target and stop checks support 5m, 1h and 4h.',
        'Giriş, hedef ve stop kontrolü için 5 dk, 1 sa veya 4 sa seç.'),
      window:phrase('Previous UTC day or previous UTC week?','Önceki UTC günü mü, önceki UTC haftası mı?'),
      compare:phrase('Which periods should I compare? Try “EMA 9 21 vs SMA 9 21”.',
        'Hangi dönemleri kıyaslayayım? Örneğin “EMA 9 21 ile SMA 9 21 karşılaştır” yaz.'),
      context:phrase('Which indicator or drawing do you mean?','Hangi göstergeyi veya çizimi kastettin?'),
      period:phrase('Use distinct periods from 2 to 200.','2 ile 200 arasında farklı dönemler seç.'),
      market:phrase('Specify a single listed symbol and period first.','Önce bir sembol ve süre belirt. Örneğin “BTC/USD 5 dk aç ve ICT çiz”.'),
      chain:phrase('I couldn’t combine those steps. Nothing changed.','Bu adımları birlikte uygulayamadım. Değişiklik yapmadım.')
    };
    replyAdam(notes[dialogue.issue],dialogue.issue!=='chain'?'':phrase('Try “EMA 9 and 21 add, then backtest this”.',
      'Örneğin “EMA 9 ve 21 kur, sonra bunu test et” yaz.'));return;
  }
  if(dialogue.action){applyAdamRequest(dialogue.action);return;}
  const {steps,target}=dialogue;
  const stopped=()=>phrase('The chart or candle data changed. Remaining steps were not run.',
    'Grafik veya mum verisi değişti. Kalan adımları uygulamadım.');
  const run=(scope=null,confirmed=null)=>{
    const proof=adamChainProof();
    if(scope&&(!confirmed||confirmed!==proof||!adamVerifiedTarget(scope))){replyAdam(stopped());return;}
    if(!proof){
      replyAdam(phrase('Wait for verified closed candles first.','Önce kapanmış mumların doğrulanmasını bekle.'));return;
    }
    let receipt=scope?currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source:'';
    const withReceipt=text=>[receipt,text].filter(Boolean).join('\n');
    const final=steps.at(-1);
    if(steps.length===2){
      const first=steps[0];
      let result;
      try{result=changeIndicators(first);}catch{
        replyAdam(withReceipt(phrase('I could not verify the indicator. I skipped the next step.',
          'Göstergeyi doğrulayamadım. Sonraki adımı uygulamadım.')));return;
      }
      if(adamChainProof()!==proof){replyAdam(withReceipt(stopped()));return;}
      const exists=first.kind==='custom'&&adamCustomIsVisible(first);
      if(first.kind==='custom'?!exists:!result.changed&&!result.satisfied){
        replyAdam(withReceipt([result.text,phrase('The next step was not run.','Sonraki adım uygulanmadı.')].join('\n')),result.details);return;
      }
      chartReadingDock.recordVerified?.(phrase('Indicator checked before the next step.','Sonraki adımdan önce gösterge doğrulandı.'));
      receipt=withReceipt(result.text);
    }
    if(final.kind==='closedCandle'){answerAdamClosedCandle(receipt,final.detail);return;}
    if(final.kind==='conditionalBreak'){
      const now=Date.now()/1000,cadence=Number(loadedInterval)*60;
      chartQuestion={name:currentSymbol()[0],interval:loadedInterval,study:'breaks',pinnedSource:source,
        pinnedReplay:replayEnd,actionReceipt:receipt,verifiedStudyOnly:true,studyDrawing:'requested'};
      const data=revealed();
      const result=evaluateConditionalBreak(activeAdamStudyMark(data),data,cadence,now);
      if(!analysis||chartOffset||result.kind==='no-data'){
        replyAdam(withReceipt(phrase('I need recent consecutive closed candles at the live edge. Nothing drawn.',
          'Son mumlarda güncel, ardışık kapanışları doğrulayamadım. Çizmedim.')));return;
      }
      if(result.kind!=='confirmed'){
        replyAdam(withReceipt(phrase('No close-confirmed structure break on the last closed candle. Nothing drawn.',
          'Son kapanan mumda teyitli yapı kırılımı yok. Çizmedim.')));return;
      }
      renderChartAnswer();return;
    }
    if(final.kind==='chartStudy'){
      chartQuestion={name:currentSymbol()[0],interval:loadedInterval,study:final.study,breakFilter:final.breakFilter,
        pinnedSource:source,pinnedReplay:replayEnd,recordStudy:adamContext.enabled(),actionReceipt:receipt,
        verifiedStudyOnly:true,studyDrawing:final.draw?'requested':null};
      renderChartAnswer();return;
    }
    if(final.kind==='inventory'){
      const {ids,custom}=layerSnapshot();
      const items=ids.filter(id=>Object.hasOwn(layerNames,id)).map(id=>phrase(...layerNames[id]));
      if(custom)items.push(custom.type+' '+custom.periods.join(' / '));
      replyAdam(withReceipt(items.length?items.length+phrase(' active layers',' açık katman')+'\n'+items.join(' · '):
        phrase('No visible layers.','Açık katman yok.')));return;
    }
    if(['technical','streak'].includes(final.kind)){
      const scope=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
      const result=technicalReport(bars.slice(0,visibleCandleEnd()),final,
        {scope,now:Date.now()/1000,cadence:Number(loadedInterval)*60,phrase,priceText,timeLabel});
      if(result.verified)chartReadingDock.recordVerified?.(phrase('Closed candles checked.','Kapanmış mumlar kontrol edildi.'));
      chartQuestion={actionReceipt:receipt,workspaceReply:result.text,workspaceDetails:result.details,
        studies:result.studies,rangeVerified:result.verified,averageScope:adamAverageKey(),studyRequest:final,studyOffset:chartOffset};
      renderChartAnswer();
      return;
    }
    if(final.kind==='historyRange'){
      const proof=historicEvidence(revealed(),loadedInterval,final);
      const report=historicReport(proof,{request:final,symbol:currentSymbol()[0],interval:loadedInterval,source,phrase,priceText});
      chartQuestion={workspaceReply:report.text,workspaceDetails:report.details,rangeVerified:!!proof,historicalRange:{request:final,identity:guidedIdentity()}};
      if(proof)chartReadingDock.recordVerified?.(phrase('Complete UTC range verified.','UTC aralığındaki mumlar doğrulandı.'));
      if(!proof||!final.plot){renderChartAnswer();return;}
      startGuided({watch:{channel:{...proof,request:final}},label:proof.levels.map(l=>l.name).join(' / '),
        verify:()=>guided.get()?.watch?.channel?.key===proof.key&&readAdamActiveWatch(final)?.key===proof.key});
      return;
    }
    if(final.kind==='compareAverage'){
      const scope=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
      const result=averageComparison(bars,{...final,cadence:Number(loadedInterval)*60,now:Date.now()/1000,scope,phrase,timeLabel});
      chartQuestion={workspaceReply:result.text,workspaceDetails:result.details,averageScope:adamAverageKey(),comparison:result.comparison};
      renderChartAnswer();return;
    }
    if(final.kind==='structure'){askStructure(final.mode,receipt);return;}
    if(['summary','levels'].includes(final.kind)){
      const plot=!!final.plot;
      chartQuestion={name:currentSymbol()[0],interval:loadedInterval,intent:final.kind,plot,
        focusWhenReady:plot,pinnedSource:source,actionReceipt:receipt,explainSetup:final.explain};
      if(plot){if(chartOffset){chartOffset=0;hovered=null;keyboardCandle=null;render();return;}draw();}
      renderChartAnswer(undefined,{afterDraw:plot});return;
    }
    applyAdamRequest(final,receipt);
  };
  if(!target){run();return;}
  const controller=new AbortController(),owner={matchingLocal:true,dialogueJob:controller};
  chartQuestion=owner;
  const scope={symbol:target.instrument?.name??currentSymbol()[0],interval:target.interval??String(loadedInterval),type:chartType};
  chartReadingDock.response('working',phrase('Checking the selected candles…','Seçilen grafiğin mumları kontrol ediliyor…'));
  const active=()=>chartQuestion===owner&&!controller.signal.aborted;
  preflightAdamChart(scope,controller.signal,()=>active()&&chartReadingDock.isOpen()).then(result=>{
    if(!active())return;
    if(result==='ready'&&chartReadingDock.isOpen()){
      const proof=adamChainProof();
      if(!proof||!adamVerifiedTarget(scope)){replyAdam(stopped());return;}
      chartReadingDock.recordVerified?.(scope.symbol+' · '+scope.interval+
        phrase('m · closed candles verified',' dk · kapanmış mumlar doğrulandı'));
      run(scope,proof);return;
    }
    replyAdam(result==='changed'?phrase('The chart changed. Remaining steps stopped.','Grafik değişti. Kalan adımları durdurdum.'):
      phrase('Candles unavailable. Remaining steps stopped.','Mumları doğrulayamadım. Kalan adımları durdurdum.'));
  }).catch(()=>{
    if(active())replyAdam(phrase('Could not verify the selected chart.','Seçilen grafiği doğrulayamadım.'));
  });
}

// The study owns one transient canvas layer. It never modifies the site's
// frozen trade, FX overlay, chart objects, alarms or order state.
let adamScenarioLayer=null;
let lastCompletedAdamStudy=null;
let scenarioPaintReceipt=null;
function studyScope(){
  return JSON.stringify([chartTabOwner(),source,chartBroker,loadedInterval]);
}
function studyRevision(){
  const {total,horizon}=historicalSettings();
  return JSON.stringify([marketRevision,bars.at(-1)?.[0],total,horizon,currentChartLevelMode()]);
}
function sameStudyMarket(plan){
  return plan&&!plan.removed&&!plan.running&&plan.symbol===currentSymbol()[0]&&
    plan.provider===source&&plan.broker===chartBroker&&view==='bars'&&replayEnd===null&&!tracked;
}
function studyRequest(message){
  const q=String(message).toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[?!.,…]/g,' ').trim().replace(/\s+/g,' ');
  if(/^(?:(?:adam|peki|lutfen) )*(?:bu )?tam okumadan ne(?:ler)? sorabilirim(?: lutfen)?$/.test(q)||
     /^(?:please )?what can i ask about (?:this|the) full read(?:ing)?$/.test(q))
    return {kind:'full-reading-coverage',part:'help'};
  if(/^(?:(?:adam|peki|lutfen) )*neden animasyon yapmadin(?: lutfen)?$/.test(q)||
     /^why (?:did you not|didn['’]t you) animate$/.test(q))
    return {kind:'read-animation-reason'};
  if(/^(?:(?:adam|peki|lutfen) )*animasyon tamamlandi mi(?: lutfen)?$/.test(q)||
     /^did the animation finish$/.test(q))
    return {kind:'read-animation-status'};
  if(/^(?:(?:adam|peki|lutfen) )*animasyonu tekrar goster(?: lutfen)?$/.test(q)||
     /^(?:please )?replay the chart animation$/.test(q))
    return {kind:'read-animation-replay'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada (?:kac mum yukseldi dustu ve yatay kaldi|yukselen dusen ve yatay mum sayisi (?:neydi|kacti))(?: lutfen)?$/.test(q)||
     /^how many candles (?:rose fell and stayed flat|closed (?:up down and flat|higher lower and unchanged)) in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'directions'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada (?:tepe ve dip|en yuksek ve en dusuk(?: fiyat)?) hangi mum(?:daydi|larda goruldu)(?: lutfen)?$/.test(q)||
     /^which candles? (?:made|held) the (?:highest and lowest prices|high and low) in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'extreme-candles'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada (?:en yuksek ve en dusuk(?: fiyat)?|tepe ve dip) (?:neydi|kacti)(?: lutfen)?$/.test(q)||
     /^what were the (?:highest and lowest prices|high and low) in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'extremes'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada kapanis(?: fiyati)? (?:ne kadar|yuzde kac) degisti(?: lutfen)?$/.test(q)||
     /^how much did (?:the )?(?:closing price|close) change in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'close-change'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada (?:oynaklik|volatilite) (?:nasil(?:di)?|(?:artti|azaldi|degisti) mi)(?: lutfen)?$/.test(q)||
     /^(?:did volatility (?:increase|decrease|change)|what was volatility like) in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'volatility'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada hangi destek ve direncleri (?:gordun|buldun)(?: lutfen)?$/.test(q)||
     /^what (?:support and resistance|support and resistance levels) did you (?:see|find) in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'zones'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada rsi(?: ?14)? (?:hesapladin mi|kullandin mi)(?: lutfen)?$/.test(q)||
     /^did you (?:calculate|use) rsi(?: ?14)? in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'rsi'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*tam okumada (?:(?:veri|zaman) )?(?:boslu(?:k|gu) nerede|bosluklar nerede|bosluk var mi)(?: lutfen)?$/.test(q)||
     /^where (?:is the|are the) (?:data )?gaps? in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'gaps'};
  if(fullReadingReceipt()&&(/^(?:(?:adam|peki|lutfen) )*(?:tam okuma hangi mumdan hangi muma kadar|tam okumanin ilk ve son mum kapanisi ne)(?: lutfen)?$/.test(q)||
     /^what (?:were|are) the first and last candle close times in the full read(?:ing)?$/.test(q)))
    return {kind:'full-reading-coverage',part:'bounds'};
  if(fullReadingReceipt()&&(/^(?:adam |peki )?(?:yuklu mumlarin (?:hepsini|tamamini) okudun mu|yuklu mumlarin kaci okundu)$/.test(q)||
     /^did you read all (?:the )?loaded candles$/.test(q)))return {kind:'full-reading-coverage'};
  // A scope correction is a whole request, not a prefix for a second action.
  if(q.length<=170&&(/^(?:(?:adam|lutfen) )*(?:hepsini|tum mumlari|yuklu mumlarin (?:hepsini|tamamini)) degil (?:sadece|yalnizca) (?:ekrandaki|grafikte gorunen|gorunen) (?:(?:kapanmis|kapanan) )?(?:mumlari|barlari) (?:ozetle|ozetler misin|oku)(?: lutfen)?$/.test(q)||
    /^(?:please )?not all (?:the )?(?:loaded )?candles summari[sz]e only (?:the )?visible (?:closed )?candles(?: please)?$/.test(q)))
    return {kind:'scan',focus:'read',viewport:true};
  // Explicit visible-range wording must not fall through to the live study.
  if(/^(?:(?:adam|lutfen) )*(?:(?:sadece|yalnizca) )?(?:ekrandaki|gorunen|su an gorunen|grafikte gorunen) (?:(?:kapanmis|kapanan) )?(?:mumlari|barlari) (?:oku|incele|yorumla|okur musun|okuyabilir misin|inceler misin|inceleyebilir misin)(?: lutfen)?$/.test(q)||
     /^(?:please )?read (?:only )?(?:the )?visible (?:closed )?candles(?: please)?$/.test(q))
    return {kind:'scan',focus:'read',viewport:true};
  if(/^(?:(?:adam|peki|lutfen) )*(?:bu|o) ozetteki ilk ve son (?:mum|bar) (?:ne zaman|saat kacta) kapandi(?: lutfen)?$/.test(q)||
     /^(?:please )?when did the first and last candles in (?:this|that) summary close(?: please)?$/.test(q))
    return {kind:'history-explain',part:'bounds'};
  if(/^(?:(?:adam|peki|lutfen) )*(?:bu|o) ozette (?:veri |zaman )?boslu(?:gu|k) (?:var mi|var miydi)(?: lutfen)?$/.test(q)||
     /^(?:please )?(?:were|are) there any (?:data |time )?gaps in (?:this|that) summary(?: please)?$/.test(q))
    return {kind:'history-explain',part:'gaps'};
  if(/^(?:(?:adam|peki|lutfen) )*(?:bu|o) ozetteki (?:veri |zaman )?bosluklar (?:nerede(?:ydi)?|hangi aralikta(?:ydi)?)(?: lutfen)?$/.test(q)||
     /^(?:please )?where (?:were|are) the (?:data |time )?gaps in (?:this|that) summary(?: please)?$/.test(q))
    return {kind:'history-explain',part:'gap-intervals'};
  if(chartQuestion?.historyReading?.explicit){
    if(/^(?:(?:adam|peki|lutfen) )*(?:tam (?:teknik )?okuma icin (?:daha )?kac (?:mum|bar)(?: daha)? (?:lazim|gerek|gerekiyor)|kac (?:mum|bar) daha (?:lazim|gerek|gerekiyor))(?: lutfen)?$/.test(q)||
       /^(?:please )?how many(?: more)? (?:closed )?candles (?:do (?:i|we|you) need|are needed) for (?:a |the )?full (?:technical )?read(?:ing)?$/.test(q))
      return {kind:'history-explain',part:'readiness'};
    if(/^(?:(?:adam|peki|lutfen) )*(?:neden|niye) rsi(?: ?14)?(?: yi)? (?:gostermedin|vermedin|hesaplamadin|yok)$/.test(q)||
       /^why (?:didn['’]?t|did not) you (?:show|calculate) (?:the )?rsi(?: ?14)?$/.test(q))
      return {kind:'history-explain',part:'rsi'};
    if(/^(?:(?:adam|peki|lutfen) )*(?:neden|niye) (?:sadece|yalnizca) (?:ozetledin|ozet verdin|mumlari saydin)$/.test(q)||
       /^why did you only (?:summari[sz]e|give a summary)$/.test(q))
      return {kind:'history-explain',part:'summary'};
  }
  if(chartQuestion?.historyReading&&/^(?:(?:adam|peki|gercekten|bundan|buna|lutfen) )*(?:emin(?: ?mi(?:sin|siniz|sn|sniz)?| misn)?|eminmi sin|are you sure|double check|recheck|(?:(?:bir daha|yeniden|tekrar|bastan sona|bastan|bir kez daha) )+(?:kontrol et|incele|bak|kontrol eder(?: misin)?|bakar(?: misin)?|bakabilir(?: misin)?))(?: lutfen)?$/.test(q))
    return {kind:'history-recheck'};
  if(/^(?:(?:adam|peki|gercekten|bundan|buna|bu islemden|bu pozisyondan|verdigin pozisyondan|verdigin islemden|lutfen) )*(?:emin ?mi(?:sin|siniz|sn)|emin misn|eminmi sin|are you sure|double check|recheck|(?:(?:bu |verdigin )?(?:islemi|pozisyonu|plani|oneriyi) )?(?:(?:bir daha|yeniden|tekrar|bastan sona|bastan|bir kez daha) )+(?:kontrol et|incele|bak|analiz et|degerlendir))(?: lutfen)?$/.test(q))return {kind:'review'};
  return readScenarioRequest(message,token=>{
    const name=token.toUpperCase();
    const exact=instrumentsByName.get(name)??instrumentsByName.get(name.replace(/^([A-Z]{3})([A-Z]{3})$/,'$1/$2'));
    if(exact)return exact.name;
    const found=readAdamMarketSwitch(token+' aç');
    return found?.kind==='resolved'?found.instrument.name:null;
  },Boolean(chartQuestion?.comparisonStudy||sameStudyMarket(lastCompletedAdamStudy)));
}
function studyGate(){
  const input=chartDecisionInput(),shown=describeChartDecision(input,phrase),feed=liveCandidateContext();
  const extra=isExtraChartPeriod(String(loadedInterval));
  const now=Date.now()/1000,step=Number(loadedInterval)*60,last=bars.at(-1)?.[0];
  const closed=source==='biquote'&&visibleBiquoteMarketStatus(liveState)?.kind==='closed';
  const ready=canUseChartTabs()&&!tracked&&!chartOffset&&!feedWarning&&autoFollow&&!closed&&
    !byId('pair-compare')?.open&&navigator.onLine!==false&&last+step<=now&&now-last-step<=step+120&&
    (extra||feed.kind==='ready'&&shown?.data==='ready');
  return {ready,now,status:extra?'comparison':shown?.entry,levels:extra?null:input.decision?.levels,
    mode:input.planMode,until:input.validUntil,note:closed?phrase('Market closed.','Piyasa kapalı.'):
      !autoFollow?phrase('Automatic refresh is paused.','Otomatik yenileme duraklatıldı.'):
      extra?phrase('Research only on this interval.','Bu periyotta yalnızca koşullu analiz yapılır.'):
      feed.kind==='ready'?shown?.text:feed.headline};
}
function studyLevels(selection){
  const p=selection?.levels;
  return p?[p.entry,p.stop,p.target]:[];
}
// An open candle can only suspend a draft. It must never confirm one or
// contribute to the closed-bar scan. Latch a touch through a price rebound.
function studyStopTouched(study){
  const plan=study.selection?.levels;
  if(!plan||study.selection.kind!=='conditional')return false;
  if(study.stopTouched)return true;
  const open=currentOpenCandle(),quote=currentLiveQuote();
  const extreme=open?.[0]===study.scan.at?open[plan.direction>0?3:2]:null;
  const tick=quote?.timestamp>=study.scan.at*1000?quote.price:null;
  if([extreme,tick].some(v=>Number.isFinite(v)&&v>0&&plan.direction*(v-plan.stop)<=0))study.stopTouched=true;
  return !!study.stopTouched;
}
function studyProjection(){
  const s=adamScenarioLayer;
  if(!s?.plot||!s.frame||s.removed)return null;
  const gate=studyGate();
  const current=s.scope===studyScope()&&s.revision===studyRevision()&&!chartOffset&&
    gate.ready&&s.key===studyDecisionKey(gate);
  if(current){studyStopTouched(s);return s;}
  // The historical drawing may remain a labeled reference, never a current signal.
  if(sameStudyMarket(s)&&s.selection?.levels&&canUseChartTabs()&&!byId('pair-compare')?.open)
    return {...s,reference:true};
  return null;
}
function studyDecisionKey(gate){
  const l=gate.levels;
  return JSON.stringify([gate.status,gate.mode,gate.until,l?.entry,l?.stop,l?.target,l?.management,l?.stopBasis,l?.targetBasis]);
}
function removeScenarioLayer(){
  const old=adamScenarioLayer;
  if(!sameStudyMarket(old))return false;
  old.removed=true;adamScenarioLayer=null;
  if(chartQuestion?.comparisonStudy===old)chartQuestion=null;
  return true;
}
function studyNotice(){
  return phrase('The chart or data changed. Request a fresh comparison.','Grafik veya veri değişti. Yeni bir karşılaştırma iste.');
}
function scenarioPlotStatus(study){
  if(!sameStudyMarket(study))return phrase('There is no previous ADAM plan on this chart.','Bu grafikte önceki bir ADAM planı yok.');
  const header=study.symbol+' · '+study.period+phrase('m',' dk')+' · '+study.provider;
  const shown=studyProjection(),receipt=scenarioPaintReceipt;
  let result;
  if(!study.plot){
    result=phrase('This analysis was shown as text, without a drawing.','Bu analiz yalnız metin olarak verildi; çizim oluşturulmadı.');
  }else if(study===adamScenarioLayer&&shown&&receipt?.layer===study&&
      receipt.scope===studyScope()&&receipt.revision===studyRevision()&&receipt.offset===chartOffset&&
      receipt.reference===Boolean(shown.reference)&&state==='ready'){
    result=shown.reference?
      phrase('Its drawing is visible only as a past reference, not a current signal.',
        'Çizim yalnız geçmiş referans olarak görünüyor; güncel bir sinyal değil.'):
      phrase('Its drawing was rendered on this chart. That does not confirm an entry.',
        'Çizim bu grafikte görünüyor. Bu, giriş teyidi anlamına gelmez.');
  }else{
    result=phrase('I could not verify a visible drawing for this plan in this chart view.',
      'Bu grafik görünümünde plana ait görünür bir çizimi doğrulayamadım.');
  }
  return header+'\n'+result;
}
function visibleOhlcReadingCopy(scan,scope){
  const {counts,first,last,high,low,inputBars,gapCount,recentGaps}=scan;
  const gaps=gapCount?[
    phrase('Time gaps: ','Zaman boşluğu: ')+gapCount+'. '+phrase(
      'The cause was not verified. Only visible closed candles were summarized; no gap was filled and no technical signal was produced.',
      'Nedeni doğrulanmadı. Yalnız görünen kapanmış mumları özetledim; boşlukları doldurmadım ve teknik sinyal üretmedim.'),
    (gapCount>recentGaps.length?phrase('Most recent gaps: ','En son boşluklar: '):
      phrase('Gap intervals: ','Boşluk aralıkları: '))+
      recentGaps.map(({from,to})=>timeLabel(from)+' → '+timeLabel(to)).join(' · '),
  ]:[];
  const level=n=>priceText(n,scope.symbol);
  return [
    scope.symbol+' · '+scope.interval+phrase('m',' dk')+' · '+source,
    ...(gapCount?gaps:[phrase('Short range: price movements in these candles only. A full technical read needs at least 24 consecutive closed candles.',
      'Kısa pencere: Yalnız bu mumlardaki fiyat hareketi. Tam teknik okuma için en az 24 kesintisiz kapanmış mum gerekir.')]),
    phrase('Up ','Yükselen ')+counts.up+' · '+phrase('Down ','Düşen ')+counts.down+' · '+phrase('Flat ','Yatay ')+counts.flat,
    (inputBars===1?phrase('Close: ','Kapanış: ')+level(last):
      phrase('First and last close: ','İlk ve son kapanış: ')+level(first)+' → '+level(last))+
      ' · '+phrase('Low–high: ','En düşük–en yüksek: ')+level(low)+' – '+level(high),
  ].join('\n');
}
function fullReadingReceipt(){
  return chartQuestion?.fullReading??chartQuestion?.historyReading?.coverage??chartQuestion?.comparisonStudy?.coverage;
}
function fullReadingKey(rows){
  return JSON.stringify(rows.map(row=>Array.isArray(row)?row.slice(0,5):null));
}
function fullReadingCoverage(rows,end){
  return Object.freeze({stamp:studyScope(),offset:chartOffset,replay:replayEnd,end,
    earlier:end-rows.length,later:bars.length-end,count:rows.length,rows:fullReadingKey(rows)});
}
function fullReadingMatches(receipt){
  if(!receipt||receipt.stamp!==studyScope()||receipt.offset!==chartOffset||receipt.replay!==replayEnd||tracked||
     !adamVerifiedClosedChartWindow(chartFrame))return false;
  const end=(replayEnd??bars.length)-chartOffset;
  return end===receipt.end&&bars.length-end===receipt.later&&
    fullReadingKey(bars.slice(receipt.earlier,end))===receipt.rows;
}
function fullReadingCoverageCopy({count,earlier,later}){
  const summary=phrase('Reading coverage: ','Okuma kapsamı: ')+count+'/'+(count+earlier)+phrase(
    ' loaded candles read through this chart boundary.',' yüklü mum, grafik sınırına kadar okundu.');
  return [summary,earlier?earlier+phrase(' older loaded candles were outside the 720-candle limit.',
    ' daha eski yüklü mum 720 mum sınırının dışında kaldı.'):'',
    later?later+phrase(' loaded records after the chart boundary were not used.',
      ' yüklü kayıt grafik sınırından sonra kaldığı için kullanılmadı.'):''].filter(Boolean).join(' ');
}
function fullReadingBoundsCopy(receipt){
  // The scope and OHLC must match the recorded sample before reading these indices.
  const interval=String(loadedInterval),cadence=Number(interval)*60;
  const first=bars[receipt.earlier][0]+cadence,last=bars[receipt.end-1][0]+cadence;
  return [currentSymbol()[0]+' · '+interval+phrase('m',' dk')+' · '+source,
    phrase('First candle close: ','İlk mum kapanışı: ')+timeLabel(first),
    phrase('Last candle close: ','Son mum kapanışı: ')+timeLabel(last),
    phrase('Closed candles read: ','Okunan kapanmış mum: ')+receipt.count].join('\n');
}
function fullReadingGapsCopy(receipt){
  // Inspect only the exact closed sample recorded in the completed read.
  const interval=String(loadedInterval),cadence=Number(interval)*60;
  const header=currentSymbol()[0]+' · '+interval+phrase('m',' dk')+' · '+source;
  const gaps=[];
  let missing=0,aligned=true,tooClose=0;
  for(let i=receipt.earlier+1;i<receipt.end;i++){
    const previous=bars[i-1][0],next=bars[i][0],distance=next-previous;
    if(distance===cadence)continue;
    if(distance<cadence){tooClose++;aligned=false;continue;}
    gaps.push([previous+cadence,next]);
    if(distance%cadence===0)missing+=distance/cadence-1;
    else aligned=false;
  }
  const sample=phrase('Closed candles read: ','Okunan kapanmış mum: ')+receipt.count;
  if(!gaps.length&&!tooClose)return [header,sample,receipt.count===1?phrase(
    'There is only one candle; no interval to check.','Tek mum okundu; kontrol edilecek mum aralığı yok.'):phrase(
    'There are no time gaps between candles in this sample.','Bu örnekte mumlar arasında zaman boşluğu yok.')].join('\n');
  const ranges=gaps.slice(-3).map(([from,to])=>timeLabel(from)+' → '+timeLabel(to));
  return [header,sample,phrase('Time gaps: ','Zaman boşluğu: ')+gaps.length,
    tooClose?tooClose+phrase(' adjacent openings were closer than the chart interval.',
      ' komşu mumun açılış aralığı grafik süresinden kısa.'):'',
    aligned?phrase('Unrecorded candle openings: ','Kaydı olmayan mum açılışı: ')+missing:phrase(
      'Some intervals are off the time grid; the missing candle count was not verified.',
      'Bazı aralıklar zaman dilimine uymuyor; eksik mum adedini doğrulamadım.'),
    ranges.length?(gaps.length>3?phrase('Latest 3 gaps (expected open → next recorded open): ',
      'Son 3 boşluk (beklenen açılış → sonraki kayıtlı açılış): '):phrase(
      'Gap intervals (expected open → next recorded open): ','Boşluk aralıkları (beklenen açılış → sonraki kayıtlı açılış): '))+
      ranges.join(' · '):'',
    phrase('The cause was not verified.','Nedeni doğrulanmadı.')].filter(Boolean).join('\n');
}
function completeFullReadingEvidence(coverage,scan,mode){
  const ctx=scan.context,depth=mode==='technical'?scan.depth:null;
  // Retain the evidence shown by the completed report, not a new study.
  const report=depth?depthCopy(depth,{price:priceText,time:timeLabel,t:phrase}):null;
  const zones=report?Object.freeze(report.levels):null;
  const observed=mode==='technical'?depth:scan;
  const extremes=Number.isFinite(observed?.high)&&Number.isFinite(observed?.low)&&observed.high>=observed.low
    ?Object.freeze({high:observed.high,low:observed.low,gaps:(depth?.gaps??scan.gapCount??0)>0}):null;
  const step=Number(loadedInterval)*60;
  const extremeCandles=extremes&&Number.isSafeInteger(step)&&step>0&&
    [observed.highAt,observed.lowAt].every(at=>Number.isSafeInteger(at)&&at>0&&Number.isSafeInteger(at+step))
    ?Object.freeze({highClose:observed.highAt+step,lowClose:observed.lowAt+step}):null;
  const counts=mode==='technical'?depth:scan.counts;
  const {up,down,flat}=counts??{};
  const directions=[up,down,flat].every(n=>Number.isSafeInteger(n)&&n>=0)&&up+down+flat===coverage.count
    ?Object.freeze({up,down,flat,gaps:(depth?.gaps??scan.gapCount??0)>0}):null;
  return Object.freeze({...coverage,mode,zones,extremes,extremeCandles,directions,depthRun:depth?.run??null,volatility:report?.volatility||null,movement:report?.movement||null,
    rsi:mode==='technical'&&Number.isFinite(ctx?.rsi)?ctx.rsi:null,
    rsiRun:mode==='technical'&&Number.isSafeInteger(ctx?.run)?ctx.run:null});
}
function fullReadingRSICopy(receipt){
  if(receipt.mode==='gap')return phrase(
    'I did not calculate RSI14 in that report. Because the window had time gaps, this reading only summarized observed OHLC.',
    'Bu okumada RSI14 hesaplamadım. Zaman boşlukları olduğu için yalnızca kapanmış mumların fiyatlarını özetledim.');
  if(receipt.mode==='short')return phrase(
    'I did not calculate RSI14 in that report. I read '+receipt.count+' closed candles; this report needs 24 consecutive closed candles for its technical section.',
    'Bu okumada RSI14 hesaplamadım. '+receipt.count+' kapanmış mum okudum; bu raporun teknik bölümü için 24 kesintisiz kapanmış mum gerekiyor.');
  if(!Number.isFinite(receipt.rsi))return phrase(
    'A numeric RSI14 value was not verified for that report. I did not calculate a new value.',
    'O raporda sayısal bir RSI14 değeri doğrulanmadı. Yeni değer hesaplamadım.');
  const value=receipt.rsi.toFixed(1).replace('.',phrase('.',','));
  const section=Number.isSafeInteger(receipt.rsiRun)&&receipt.rsiRun<receipt.count?phrase(
    ' It used the final uninterrupted stretch of '+receipt.rsiRun+' closed candles, not the older candles across a gap.',
    ' Hesapta, boşluktan önceki mumlar değil, sondaki '+receipt.rsiRun+' kesintisiz kapanmış mum kullanıldı.'):'';
  return phrase('Yes. RSI14 in that report: ','Evet. O rapordaki RSI14: ')+value+'.'+section+phrase(
    ' It was reported in the text, not added as a chart indicator.',
    ' Değeri metinde verdim; grafiğe gösterge eklemedim.');
}
function fullReadingZonesCopy(receipt){
  if(receipt.mode==='gap')return phrase(
    'That full reading only summarized closed-candle prices because of time gaps. It did not measure support or resistance.',
    'Zaman boşlukları nedeniyle bu tam okumada yalnızca kapanmış mumların fiyatlarını özetledim. Destek veya direnç ölçmedim.');
  if(receipt.mode==='short')return phrase(
    'That full reading only summarized '+receipt.count+' closed candles. Its technical section needs 24 consecutive closed candles; it did not measure support or resistance.',
    'Bu tam okumada yalnızca '+receipt.count+' kapanmış mumu özetledim. Teknik bölüm için 24 kesintisiz kapanmış mum gerekiyor; destek veya direnç ölçmedim.');
  if(!receipt.zones)return phrase(
    'Support and resistance evidence was not verified in that report. I did not run a new scan.',
    'O raporda destek ve direnç kanıtı doğrulanmadı. Yeni tarama yapmadım.');
  const scope=receipt.depthRun<receipt.count?phrase(
    'This check used the final '+receipt.depthRun+' consecutive closed candles of the recorded range.',
    'Bu kontrol, kayıtlı aralığın sonundaki '+receipt.depthRun+' kesintisiz kapanmış mumla yapıldı.'):'';
  if(!receipt.zones.length)return [phrase(
    'No support or resistance zone with repeated pivots was verified in that full reading.',
    'Bu tam okumada tekrarlanan dönüşlerle doğrulanmış destek veya direnç bölgesi bulunmadı.'),scope].filter(Boolean).join(' ');
  return [currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source,
    phrase('Levels observed in that full reading:','Bu tam okumada görülen seviyeler:'),...receipt.zones,scope,
    phrase('These are recorded observations, not trade targets. I did not run a new scan or add drawings.',
      'Bunlar o okumadaki gözlemler, işlem hedefi değil. Yeni tarama yapmadım veya çizim eklemedim.')].filter(Boolean).join('\n');
}
function fullReadingVolatilityCopy(receipt){
  if(receipt.mode==='gap')return phrase(
    'Time gaps limited that full reading to a closed-candle price summary. It did not compare volatility.',
    'Zaman boşlukları nedeniyle bu tam okumada yalnızca kapanmış mumların fiyatlarını özetledim. Oynaklığı karşılaştırmadım.');
  if(receipt.mode==='short')return phrase(
    'That full reading only summarized '+receipt.count+' closed candles. Comparing volatility requires at least 26 consecutive closed candles.',
    'Bu tam okumada yalnızca '+receipt.count+' kapanmış mumu özetledim. Oynaklık kıyası için en az 26 kesintisiz kapanmış mum gerekiyor.');
  if(!Number.isSafeInteger(receipt.depthRun))return phrase(
    'No verified volatility comparison was available in that full reading. I did not run a new scan.',
    'O tam okumada doğrulanmış bir oynaklık kıyası yoktu. Yeni tarama yapmadım.');
  if(receipt.depthRun<26)return phrase(
    'No volatility comparison in that report: the uninterrupted stretch had '+receipt.depthRun+' closed candles and needs at least 26.',
    'O raporda oynaklık kıyası yok: Kesintisiz bölümde '+receipt.depthRun+' kapanmış mum vardı, en az 26 gerekiyor.');
  if(!receipt.volatility)return phrase(
    'No volatility ratio was verified for that report. The previous 20 candles need a non-zero average true range for a valid comparison.',
    'O raporda oynaklık oranı doğrulanmadı. Geçerli kıyas için önceki 20 mumun ortalama gerçek aralığı sıfırdan büyük olmalı.');
  return [currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source,
    phrase('In that full reading: ','O tam okumada: ')+receipt.volatility,
    phrase('I compared the average true range of the last 5 closed candles with the previous 20 in the same uninterrupted stretch.',
      'Son 5 kapanmış mumun ortalama gerçek aralığını, aynı kesintisiz bölümdeki ondan önceki 20 mumla karşılaştırdım.'),
    phrase('This describes that sample, not the next candles. I did not run a new scan.',
      'Bu, o aralığın ölçümü; sonraki mumların tahmini değil. Yeni tarama yapmadım.')].join('\n');
}
function fullReadingCloseChangeCopy(receipt){
  if(receipt.mode==='gap')return phrase(
    'This full reading summarized closed-candle prices because of time gaps. It did not compare closing-price changes across the 5-, 20- and 60-candle windows.',
    'Zaman boşlukları nedeniyle bu tam okumada yalnızca kapanmış mumların fiyatlarını özetledim. 5, 20 ve 60 mumluk kapanış değişimlerini karşılaştırmadım.');
  if(receipt.mode==='short')return phrase(
    'This full reading only summarized '+receipt.count+' closed candles. Its technical section did not run, so there are no recorded window returns.',
    'Bu tam okumada yalnızca '+receipt.count+' kapanmış mumu özetledim. Teknik bölüm çalışmadığı için kayıtlı dönem değişimi yok.');
  if(!receipt.movement)return phrase(
    'No verified closing-price comparison was recorded in that full reading. I did not calculate a new one.',
    'O tam okumada doğrulanmış bir kapanış değişimi kaydedilmedi. Yeni hesaplama yapmadım.');
  const sample=receipt.depthRun<receipt.count?phrase(
    'The comparison used the final '+receipt.depthRun+' consecutive closed candles, excluding older candles across a gap.',
    'Kıyas sondaki '+receipt.depthRun+' kesintisiz kapanmış mumla yapıldı; boşluğun öncesindeki mumları kapsamaz.'):'';
  const unavailable=receipt.depthRun<=60?(receipt.depthRun<=20?phrase(
    'The report did not have enough consecutive closes for the 20- and 60-candle comparisons.',
    '20 ve 60 mumluk kıyas için kesintisiz kapanış sayısı yetmedi.'):phrase(
    'The report did not have enough consecutive closes for the 60-candle comparison.',
    '60 mumluk kıyas için kesintisiz kapanış sayısı yetmedi.')):'';
  return [currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source,
    phrase('Closing-price changes in that full reading: ','O tam okumadaki kapanış değişimleri: ')+receipt.movement,
    sample,unavailable,
    phrase('Each percentage compares the last close in that report with the close that many candles earlier; it is not a live price change.',
      'Her yüzde, o rapordaki son kapanışı belirtilen sayıda mum önceki kapanışla karşılaştırır. Anlık fiyat değişimi değil.')].filter(Boolean).join('\n');
}
function fullReadingExtremesCopy(receipt){
  const range=receipt.extremes;
  if(!range)return phrase(
    'That full reading did not verify the highest and lowest prices. I did not run a new scan.',
    'O tam okumada en yüksek ve en düşük fiyat doğrulanmadı. Yeni tarama yapmadım.');
  const header=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
  const scope=phrase('Range of the '+receipt.count+' closed candles read, including wick extremes:',
    'Okunan '+receipt.count+' kapanmış mumun fiyat aralığı, fitiller dahil:');
  const lines=range.high===range.low?[phrase('Highest and lowest: ','En yüksek ve en düşük aynı: ')+priceText(range.high)]:[
    phrase('Highest: ','En yüksek: ')+priceText(range.high),
    phrase('Lowest: ','En düşük: ')+priceText(range.low),
  ];
  const gaps=range.gaps?phrase('Only recorded candles are included; time gaps were not filled.',
    'Yalnız kaydı olan mumlar dahil; zaman boşlukları doldurulmadı.'):'';
  return [header,scope,...lines,gaps].filter(Boolean).join('\n');
}
function fullReadingExtremeCandlesCopy(receipt){
  const range=receipt.extremes,times=receipt.extremeCandles;
  if(!range||!times)return phrase(
    'That full reading did not verify the candles carrying the high and low. I did not run a new scan.',
    'O tam okumada tepeyi ve dibi taşıyan mumları doğrulayamadım. Yeni tarama çalıştırmadım.');
  const header=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
  const label=phrase(' · Candle close: ',' · Mum kapanışı: ');
  const highs=phrase('Highest wick: ','En yüksek fitil: ')+priceText(range.high)+label+timeLabel(times.highClose);
  const lows=phrase('Lowest wick: ','En düşük fitil: ')+priceText(range.low)+label+timeLabel(times.lowClose);
  const timing=phrase('These are candle close times, not the exact times the prices were reached. On a tie, the last recorded candle is shown.',
    'Bunlar mumların kapanış saatleri, fiyatların görüldüğü an değil. Aynı uca birden fazla mum ulaştıysa son kaydı gösterdim.');
  const gaps=range.gaps?phrase('Only recorded candles are included; time gaps were not filled.',
    'Yalnız kaydı olan mumlar dahil; zaman boşlukları doldurulmadı.'):'';
  return [header,highs,lows,timing,gaps].filter(Boolean).join('\n');
}
function fullReadingDirectionsCopy(receipt){
  const counts=receipt.directions;
  if(!counts)return phrase(
    'Candle directions were not verified in that full reading. I did not run a new scan.',
    'O tam okumada mum yönlerinin sayısı doğrulanmadı. Yeni tarama yapmadım.');
  const header=currentSymbol()[0]+' · '+loadedInterval+phrase('m',' dk')+' · '+source;
  const scope=phrase('Directions of the '+receipt.count+' closed candles in that full reading:',
    'O tam okumadaki '+receipt.count+' kapanmış mumun yönü:');
  const summary=phrase('Up: ','Yükselen: ')+counts.up+' · '+phrase('Down: ','Düşen: ')+counts.down+
    ' · '+phrase('Flat: ','Yatay: ')+counts.flat;
  const method=phrase('Each close is compared with its own open, not the previous candle.',
    'Her mumun kapanışı kendi açılışıyla karşılaştırıldı, önceki mumla değil.');
  const gaps=counts.gaps?phrase('Only recorded candles were counted; time gaps were not filled.',
    'Yalnız kaydı olan mumlar sayıldı; zaman boşlukları doldurulmadı.'):'';
  return [header,scope,summary,method,gaps].filter(Boolean).join('\n');
}
function fullReadingHelpCopy(receipt){
  const prompts=[
    phrase('Did you read all the loaded candles?','Yüklü mumların hepsini okudun mu?'),
    phrase('What were the first and last candle close times in the full read?','Tam okuma hangi mumdan hangi muma kadar?'),
    phrase('Where are the data gaps in the full reading?','Tam okumada veri boşluğu nerede?'),
  ];
  if(receipt.extremes)prompts.push(
    phrase('What were the highest and lowest prices in the full reading?','Tam okumada en yüksek ve en düşük fiyat neydi?'));
  if(receipt.extremeCandles)prompts.push(
    phrase('Which candles held the high and low in the full reading?','Tam okumada tepe ve dip hangi mumdaydı?'));
  if(receipt.directions)prompts.push(
    phrase('How many candles closed up, down and flat in the full reading?','Tam okumada kaç mum yükseldi, düştü ve yatay kaldı?'));
  if(Number.isFinite(receipt.rsi))prompts.push(
    phrase('Did you calculate RSI14 in the full reading?','Tam okumada RSI hesapladın mı?'));
  if(Array.isArray(receipt.zones))prompts.push(
    phrase('What support and resistance levels did you find in the full reading?','Tam okumada hangi destek ve dirençleri gördün?'));
  if(receipt.volatility)prompts.push(
    phrase('Did volatility increase in the full reading?','Tam okumada oynaklık arttı mı?'));
  if(receipt.movement)prompts.push(
    phrase('How much did the closing price change in the full reading?','Tam okumada kapanış fiyatı ne kadar değişti?'));
  const limit=receipt.mode==='gap'?phrase(
    'This report only summarized prices because there were time gaps.',
    'Zaman boşlukları nedeniyle bu raporda yalnızca fiyatları özetledim.'):
    receipt.mode==='short'?phrase(
      'This report only summarized prices because the window was short.',
      'Aralık kısa olduğu için bu raporda yalnızca fiyatları özetledim.'):'';
  return [phrase('You can ask about this report:','Bu rapor için şunları sorabilirsin:'),limit,
    ...prompts.map(prompt=>'• '+prompt)].filter(Boolean).join('\n');
}
function replyFullReadingCoverage(part){
  const receipt=fullReadingReceipt();
  if(!receipt){
    if(part==='help')replyAdam(phrase(
      'There is no completed full reading yet. Start with “Read the whole chart”, then ask what you can ask about that report.',
      'Henüz tamamlanmış bir tam okuma yok. Önce “Grafiği baştan sona oku” de; sonra bu rapordan ne sorabileceğini söyleyebilirim.'));
    return;
  }
  const same=fullReadingMatches(receipt);
  const answer=same?(part==='bounds'?fullReadingBoundsCopy(receipt):
    part==='gaps'?fullReadingGapsCopy(receipt):part==='rsi'?fullReadingRSICopy(receipt):
    part==='zones'?fullReadingZonesCopy(receipt):
    part==='volatility'?fullReadingVolatilityCopy(receipt):
    part==='close-change'?fullReadingCloseChangeCopy(receipt):
    part==='help'?fullReadingHelpCopy(receipt):
    part==='extremes'?fullReadingExtremesCopy(receipt):
    part==='extreme-candles'?fullReadingExtremeCandlesCopy(receipt):
    part==='directions'?fullReadingDirectionsCopy(receipt):fullReadingCoverageCopy(receipt)):phrase(
    'The chart or the recorded candle range changed. Ask “Read the whole chart” again. I did not run a new reading.',
    'Grafik ya da kayıtlı mum aralığı değişti. Yeniden “Grafiği baştan sona oku” de. Yeni okuma çalıştırmadım.');
  replyAdam(answer,'',chartQuestion?.historyReading,receipt);
}
function replyVisibleChartReading(scope,intent,previous=null){
  const frame=chartFrame,offset=chartOffset,input=bars,stamp=studyScope();
  const explicit=previous?.explicit??Boolean(intent.viewport&&intent.lens!=='full');
  const historyReading=previous??Object.freeze({stamp,lens:intent.lens,explicit,rows:null});
  const changed=()=>replyAdam(explicit?phrase(
    'I could not verify the same visible range. Ask “Read the visible candles” to check it again. I left the chart unchanged.',
    'Aynı görünür pencereyi doğrulayamadım. Yeniden incelemem için “Ekrandaki mumları oku” de. Grafiği değiştirmedim.'):phrase(
    'I could not verify the same historical window. Ask “Read the chart” to check what is visible now. I left the chart unchanged.',
    'Aynı geçmiş pencereyi doğrulayamadım. Şu an görünen kısmı incelemem için “Grafiği oku” de. Grafiği değiştirmedim.'),
    '',historyReading);
  const window=adamVerifiedClosedChartWindow(frame);
  if(!window||tracked||(!explicit&&!offset&&historyReading.lens!=='full')||scope.symbol!==currentSymbol()[0]||scope.interval!==String(loadedInterval)){
    if(previous){changed();return;}
    replyAdam(explicit?phrase('I could not verify the visible range. I left the chart unchanged.',
      'Görünen aralığı doğrulayamadım. Grafiği değiştirmedim.'):
      phrase('The visible historical window could not be verified. I left the chart unchanged.',
      'Görünen geçmiş pencereyi doğrulayamadım. Grafiği değiştirmedim.'),'',historyReading);return;
  }
  if(previous&&(previous.stamp!==stamp||!previous.rows)){changed();return;}
  const whole=historyReading.lens==='full';
  // A disconnected live chart is not a deliberate historical view.
  const offlineFullTour=whole&&intent.tour===true&&navigator.onLine===false&&
    !offset&&autoFollow&&replayEnd===null&&['Kraken','biquote'].includes(source);
  // An explicit full-history read ends at this exact frame. Even replay
  // must not expose a close to the right of the selected range.
  const rows=input.slice(whole?Math.max(0,window.last-720):window.first,window.last);
  const short=(explicit||whole)&&rows.length<24;
  const timing={cadence:Number(scope.interval)*60,now:Date.now()/1000};
  const continuous=short?measureShortVisibleReading(rows,timing):measureVisibleHistoricalReading(rows,timing);
  const gapped=(explicit||whole)&&!continuous?measureGappedVisibleReading(rows,timing):null;
  const scan=continuous??gapped;
  if(!scan){
    if(previous){changed();return;}
    if(offlineFullTour){
      replyAdam(phrase('No internet connection. I could not verify the previously loaded candles. I did not add a drawing.',
        'İnternet bağlantısı yok. Önceden yüklenmiş mumları doğrulayamadım. Yeni çizim yapmadım.'),'',historyReading);return;
    }
    if(whole&&!intent.tour){
      replyAdam(phrase('I could not verify the previously loaded closed candles for a full reading. I left the chart unchanged.',
        'Tam okuma için yüklü kapanmış mumları doğrulayamadım. Grafiği değiştirmedim.'),'',historyReading);return;
    }
    replyAdam(explicit?phrase(
      'I could not verify the visible closed candles. I did not add candles from outside the view.',
      'Görünen kapanmış mumları doğrulayamadım. Ekran dışından mum eklemedim.'):
      phrase('The visible window needs at least 24 consecutive closed candles. I left the chart unchanged.',
      'Görünen pencere için en az 24 kesintisiz kapanmış mum gerekiyor. Grafiği değiştirmedim.'),'',historyReading);return;
  }
  // Compare the actual validated closes, not a redraw counter or array identity.
  const rowKey=JSON.stringify(rows.map(row=>row.slice(0,5)));
  if(previous&&rowKey!==previous.rows){changed();return;}
  const result=short||gapped?{text:visibleOhlcReadingCopy(scan,scope),details:''}:studyAnswer(scan,{kind:'read',levels:null},{symbol:scope.symbol,interval:scope.interval,source,
    focus:'read',lens:historyReading.lens,price:priceText,time:timeLabel,t:phrase});
  if(chartFrame!==frame||chartOffset!==offset||bars!==input||studyScope()!==stamp||
     !adamVerifiedClosedChartWindow(frame)){
    if(previous){changed();return;}
    replyAdam(phrase('The chart window changed before I could verify the reading.','Okuma doğrulanmadan grafik penceresi değişti.'),
      '',historyReading);return;
  }
  const bounds=(offlineFullTour?phrase('Previously loaded closed candles: ','Önceden yüklenmiş kapanmış mumlar: '):
    whole?phrase('Loaded history · closed candles: ','Yüklü geçmiş · mum kapanışları: '):
    explicit?phrase('Visible range · closed candles: ','Görünen aralık · mum kapanışları: '):
    phrase('Historical window · closed candles: ','Geçmiş pencere · mum kapanışları: '))+
    timeLabel(scan.firstClose)+' – '+timeLabel(scan.at);
  const checked=previous?(explicit?phrase('I rechecked the same visible range.','Aynı görünür pencereyi yeniden kontrol ettim.'):
    phrase('I rechecked the same historical window.','Aynı geçmiş pencereyi yeniden kontrol ettim.')):'';
  const count=explicit&&historyReading.lens!=='visible'?phrase('Closed candles read: ','İncelenen kapanmış mum: ')+scan.inputBars+
    (frame.count>frame.closedCount?phrase(' · Forming candle excluded.',' · Oluşan mum dahil edilmedi.'):''):'';
  const mode=offlineFullTour?phrase(
    'No internet connection. I could not verify live data, so I only read the loaded candles and did not add a drawing.',
    'İnternet bağlantısı yok. Canlı veriyi doğrulayamadım; yalnız yüklü mumları okudum ve yeni çizim yapmadım.'):
    intent.tour?phrase('I kept the historical chart in place and used text instead of an animation.',
    'Geçmiş grafiği yerinde tuttum; animasyon yerine metinle anlattım.'):'';
  const basis=chartType==='heikin'?phrase('The reading uses the underlying OHLC candles, not the transformed candles.',
    'Okuma, dönüşümlü mumlardan değil kaynak OHLC mumlarından yapıldı.'):'';
  const coverage=whole?completeFullReadingEvidence(fullReadingCoverage(rows,window.last),scan,gapped?'gap':short?'short':'technical'):null;
  replyAdam([checked,bounds,count,coverage?fullReadingCoverageCopy(coverage):'',result.text,mode,basis].filter(Boolean).join('\n'),result.details,
    (whole?null:previous)??Object.freeze({...historyReading,rows:rowKey,coverage,explanation:explicit?Object.freeze({
      mode:gapped?'gap':short?'short':'technical',count:scan.inputBars,
      firstClose:scan.firstClose,lastClose:scan.at,
      recentGaps:Object.freeze(gapped?.recentGaps.map(({from,to})=>Object.freeze({from,to}))??[]),
      gapCount:gapped?.gapCount??0,rsiShown:/\bRSI14\b/.test(result.text),
    }):null}));
}

function explainVisibleChartReading(receipt,part){
  if(!receipt?.explicit){
    if(part==='bounds'||part==='gaps'||part==='gap-intervals')replyAdam(phrase('Read the visible candles first; I have no verified visible summary.',
      'Önce “Ekrandaki mumları oku” de; doğrulanmış bir görünür özet yok.'),'',receipt,fullReadingReceipt());
    return;
  }
  const answer=text=>replyAdam(text,'',receipt);
  const detail=receipt.explanation;
  if(!detail||!receipt.rows){
    answer(phrase('There is no verified visible reading to explain. Ask “Read the visible candles” first.',
      'Açıklayabileceğim doğrulanmış bir görünür okuma yok. Önce “Ekrandaki mumları oku” de.'));return;
  }
  const window=adamVerifiedClosedChartWindow(chartFrame);
  if(!window||tracked||receipt.stamp!==studyScope()||
     receipt.rows!==JSON.stringify(bars.slice(window.first,window.last).map(row=>Array.isArray(row)?row.slice(0,5):null))){
    answer(phrase('The chart or visible candles changed. Ask “Read the visible candles” again; I did not run a new analysis.',
      'Grafik ya da görünen mumlar değişti. Yeniden “Ekrandaki mumları oku” de; yeni analiz çalıştırmadım.'));return;
  }
  const {mode,count,gapCount,rsiShown}=detail;
  if(part==='gaps'||part==='gap-intervals'){
    if(!Number.isSafeInteger(gapCount)||gapCount<0){
      answer(phrase('Ask “Read the visible candles” again to verify time gaps.',
        'Zaman boşluklarını doğrulamak için yeniden “Ekrandaki mumları oku” de.'));return;
    }
    if(part==='gap-intervals'&&gapCount>0){
      const ranges=detail.recentGaps;
      if(!Array.isArray(ranges)||ranges.length!==Math.min(gapCount,3)||
         !ranges.every(({from,to})=>Number.isFinite(from)&&Number.isFinite(to)&&from<to)){
        answer(phrase('Ask “Read the visible candles” again to verify the gap intervals.',
          'Boşluk aralıklarını doğrulamak için yeniden “Ekrandaki mumları oku” de.'));return;
      }
      const label=gapCount>ranges.length?phrase('Latest 3 of ','Toplam ')+gapCount+phrase(' observed gaps: ',' boşluktan son 3’ü: '):
        phrase('Gap intervals in that summary: ','O özetteki boşluk aralıkları: ');
      answer(label+ranges.map(({from,to})=>timeLabel(from)+' → '+timeLabel(to)).join(' · ')+'\n'+
        phrase('Each interval shows the preceding candle close and the next candle open. I did not verify the cause.',
          'Her aralık önceki mumun kapanışını ve sonraki mumun açılışını gösterir. Nedenini doğrulamadım.'));return;
    }
    answer(gapCount>0?phrase('Time gaps between closed candles in that summary: ',
      'O özette kapanmış mumlar arasındaki zaman boşluğu sayısı: ')+gapCount+'. '+phrase(
      'I did not verify the cause.','Nedenini doğrulamadım.'):
      phrase('No time gaps between the verified closed candles in that summary.',
        'O özetteki doğrulanmış kapanmış mumlar arasında zaman boşluğu yok.'));return;
  }
  if(part==='bounds'){
    const {firstClose,lastClose}=detail;
    if(!Number.isFinite(firstClose)||!Number.isFinite(lastClose)){
      answer(phrase('Ask “Read the visible candles” again to verify the close times.',
        'Kapanış saatlerini doğrulamak için yeniden “Ekrandaki mumları oku” de.'));return;
    }
    answer(phrase('First candle close: ','İlk mum kapanışı: ')+timeLabel(firstClose)+'\n'+
      phrase('Last candle close: ','Son mum kapanışı: ')+timeLabel(lastClose));return;
  }

  if(part==='readiness'){
    if(mode==='technical'){
      answer(phrase('No more candles needed. This view already had ','Başka mum gerekmiyor. Bu görünümde zaten ')+count+phrase(
        ' consecutive closed candles; 24 are required for a full technical read.',
        ' kesintisiz kapanmış mum vardı; tam teknik okuma için 24 gerekiyor.'));return;
    }
    if(mode==='short'){
      answer(phrase('Consecutive closed candles: ','Kesintisiz kapanmış mum: ')+count+'. '+phrase(
        'For a full technical read, this range needs ','Tam teknik okuma için bu aralıkta ')+(24-count)+phrase(
        ' more consecutive closed candles. You can try zooming out.',
        ' kesintisiz kapanmış mum daha gerekiyor. Biraz uzaklaştırmayı deneyebilirsin.'));return;
    }
    // The window guard above matches the already-verified OHLC exactly.
    const cadence=Number(loadedInterval)*60;
    let first=window.first,bestFirst=first,bestLast=first;
    for(let i=first;i<window.last;i++){
      if(i>first&&bars[i][0]-bars[i-1][0]!==cadence)first=i;
      if(i-first>=bestLast-bestFirst){bestFirst=first;bestLast=i;}
    }
    const longest=bestLast-bestFirst+1;
    const bounds=timeLabel(bars[bestFirst][0]+cadence)+' – '+timeLabel(bars[bestLast][0]+cadence);
    const segment=phrase('Longest uninterrupted stretch: ','En uzun kesintisiz bölüm: ')+longest+phrase(
      ' closed candles (close times: ',' kapanmış mum (kapanış saatleri: ')+bounds+'). ';
    answer(segment+(longest<24?phrase(
      'The visible range has time gaps. A continuous stretch needs ','Görünür aralıkta zaman boşluğu var. Kesintisiz bir bölümde ')+(24-longest)+phrase(
      ' more consecutive closes to reach 24. Try finding a longer continuous stretch.',
      ' kapanış daha gerekiyor (eşik 24). Daha uzun kesintisiz bir aralık bulmayı deneyebilirsin.'):
      phrase('That stretch meets the threshold of 24, but the entire view still has gaps. You can focus on that stretch; I did not move the chart.',
        'Bu bölüm 24 mum eşiğini karşılıyor ama görünümün tamamında boşluk var. O bölüme odaklanabilirsin; grafiği oynatmadım.')));return;
  }
  const used=count+phrase(' verified closed candles in that view.',' doğrulanmış kapanmış mum vardı.');
  if(mode==='short'){
    answer(phrase('There were ','O görünümde ')+used+' '+phrase(
      'This reading needs at least 24 consecutive closed candles for its full technical report. I only summarized the observed prices; I did not calculate RSI in this mode.',
      'Bu okumanın tam teknik raporu için en az 24 kesintisiz kapanmış mum gerekiyor. Yalnız görünen fiyatları özetledim; bu modda RSI hesaplamadım.'));return;
  }
  if(mode==='gap'){
    answer(phrase('There were ','O görünümde ')+used+' '+phrase('Time gaps: ','Zaman boşluğu: ')+gapCount+'. '+phrase(
      'I did not verify the cause. I kept the summary descriptive rather than calculating RSI across the gaps.',
      'Nedenini doğrulamadım. Boşlukların üzerinden RSI hesaplamak yerine yalnız görünen mumları özetledim.'));return;
  }
  answer(part==='rsi'?(rsiShown?
    phrase('I showed RSI14 in the reading text, not as a new chart indicator.',
      'RSI14 değerini okuma metninde gösterdim; grafiğe yeni bir gösterge eklemedim.'):
    phrase('That report did not show an RSI value and did not add an indicator to the chart.',
      'O raporda RSI değeri göstermedim ve grafiğe gösterge eklemedim.')):
    phrase('The report used only ','Rapor yalnız ')+count+phrase(
      ' verified closes in the visible range. It was a chart reading, not a trade recommendation.',
      ' doğrulanmış görünür kapanışı kullandı. Bu bir grafik okumasıydı, işlem önerisi değil.'));
}

function runScenarioRequest(intent){
  if(intent.kind==='full-reading-coverage'){replyFullReadingCoverage(intent.part);return;}
  if(intent.kind==='history-explain'){explainVisibleChartReading(chartQuestion?.historyReading,intent.part);return;}
  if(intent.kind==='history-recheck'){
    const reading=chartQuestion?.historyReading;
    if(reading)replyVisibleChartReading({...currentChartTabScope(),interval:String(loadedInterval)},intent,reading);
    return;
  }
  const recent=chartQuestion?.comparisonStudy;
  if(intent.kind==='read-animation-reason'||intent.kind==='read-animation-status'||intent.kind==='read-animation-replay'){
    const activeView=view==='bars'&&!chartOffset&&replayEnd===null&&!tracked&&
      !byId('pair-compare')?.open&&!pairWorkspace?.isOpen();
    const scope=studyScope(),revision=studyRevision(),prior=chartQuestion?.animationReceipt;
    const sameChart=record=>activeView&&record?.scope===scope;
    const scoped=sameChart(recent)&&recent.focus==='read'&&sameStudyMarket(recent)?
      Object.freeze({scope,revision:recent.revision,completed:recent.animationCompleted===true,reason:studyAnimationNotice(recent),
        replayable:recent.tour||recent.motionDisabled||recent.backgroundAtStart,lens:recent.lens,
        dataRevision:recent.dataRevision,lastCandleAt:recent.closeTime}):
      sameChart(prior)?prior:null;
    const receipt=scoped?.revision===revision?scoped:null;
    if(intent.kind==='read-animation-replay'){
      if(!receipt&&scoped?.replayable&&Number.isInteger(scoped.dataRevision)&&scoped.dataRevision!==marketRevision){
        const last=bars.at(-1),gate=studyGate();
        const newerClose=gate.ready&&last?.[0]>scoped.lastCandleAt&&
          validVisibleReadingSample([last],{cadence:Number(loadedInterval)*60,now:gate.now});
        replyAdam((newerClose?phrase('On this chart, a new candle closed, so I did not replay the old animation.',
          'Bu grafikte yeni bir mum kapandı, bu yüzden eski animasyonu tekrarlamadım.'):
          phrase('Chart candle data changed, so I did not replay the old animation.',
            'Grafiğin mum verisi değişti, bu yüzden eski animasyonu tekrarlamadım.'))+
          phrase(' Ask “Analyze” for a new drawing.',' Yeni bir çizim için “Analiz et” yaz.'));return;
      }
      if(!receipt?.replayable){
        replyAdam(phrase('There is no matching chart animation to replay. Ask “Analyze” to start one on this chart.',
          'Bu grafikte yeniden gösterilecek bir animasyon kaydı yok. Yeni bir çizim için “Analiz et” yaz.'));return;
      }
      const dataReady=studyGate().ready,motion=motionAllowed();
      if(!dataReady||!motion||document.hidden){
        const text=!dataReady?phrase('I could not verify the current chart for replay. I left the chart unchanged.',
          'Animasyonu yeniden göstermek için grafiği doğrulayamadım. Grafiği değiştirmedim.'):
          !motion?phrase('Animations are off in this view. I left the chart unchanged.',
            'Bu görünümde animasyonlar kapalı. Grafiği değiştirmedim.'):
          phrase('Bring this tab to the foreground to replay the animation.',
            'Animasyonu tekrar görmek için bu sekmeyi öne getir.');
        chartQuestion={workspaceReply:text,animationReceipt:receipt};
        renderChartAnswer();return;
      }
      void runScenarioStudy(currentChartTabScope(),false,false,null,'read',{lens:receipt.lens,tour:true});return;
    }
    const reasonOnly=intent.kind==='read-animation-reason';
    const text=reasonOnly?(receipt?.reason||phrase('I have no recorded reason for skipping animation on this chart.',
      'Bu grafikte animasyonun yapılmamasına dair kayıtlı bir neden yok.')):
      receipt?.completed?phrase('The animation finished. I verified it on this chart and cleared the temporary drawing.',
        'Animasyon tamamlandı. Bu grafikte çizimi doğruladım ve geçici çizimi temizledim.'):
      receipt?.reason||phrase('I have no verified record that the animation finished on this chart.',
        'Bu grafikte animasyonun tamamlandığına dair doğrulanmış bir kayıt yok.');
    // Keep only this follow-up's scoped receipt, never the prior study or canvas.
    if(receipt){
      chartQuestion={workspaceReply:text,animationReceipt:receipt};
      renderChartAnswer();return;
    }
    replyAdam(text);return;
  }
  const previous=recent&&recent.focus!=='read'?recent:(sameStudyMarket(lastCompletedAdamStudy)?lastCompletedAdamStudy:adamScenarioLayer);
  if(intent.kind==='review'){
    if(!intent.focus&&recent?.focus==='read'&&!sameStudyMarket(previous)&&
       sameStudyMarket(recent)&&recent.scope===studyScope()){
      void runScenarioStudy(currentChartTabScope(),false,false,null,'read',{lens:recent.lens,recheck:recent});return;
    }
    if(intent.focus==='review-receipt'){
      const completed=lastCompletedAdamStudy;
      if(!sameStudyMarket(completed)||!completed.review){
        replyAdam(phrase('No completed recheck is recorded for the last plan on this chart.',
          'Bu grafikte son plan için tamamlanmış bir kontrol kaydı yok.'));return;
      }
      const gate=studyGate();
      if(!gate.ready||completed.scope!==studyScope()||completed.revision!==studyRevision()||
        completed.key!==studyDecisionKey(gate)){
        replyAdam(phrase('The last completed recheck belongs to an earlier chart or data state. No new analysis was run.',
          'Son tamamlanan kontrol önceki grafik veya veri durumuna ait. Yeni analiz yapmadım.'));return;
      }
      const header=completed.symbol+' · '+completed.period+phrase('m',' dk')+' · '+completed.provider;
      replyAdam(header+'\n'+phrase('Last completed recheck (saved result; not run again):',
        'Son tamamlanan kontrol (kayıtlı sonuç; yeniden çalıştırmadım):')+'\n'+completed.review.text,
        completed.review.details);return;
    }
    if(intent.focus==='recheck-readiness'){
      const completed=lastCompletedAdamStudy;
      if(!sameStudyMarket(completed)){
        replyAdam(phrase('There is no completed plan to check on this chart.','Bu grafikte kontrol edilecek tamamlanmış bir plan yok.'));return;
      }
      if(String(loadedInterval)!==String(completed.period)){
        replyAdam(phrase('Return to the plan’s source interval: ','Planın kaynak zaman dilimine dön: ')+completed.period+phrase(' min.',' dk.'));return;
      }
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart first.','Önce kaynak tekli grafiği aç.'));return;
      }
      const gate=studyGate(),session=source==='biquote'?visibleBiquoteMarketStatus(liveState)?.kind:null;
      const step=Number(loadedInterval)*60;
      const check=inspectRecheckReadiness(completed,bars,step,{now:gate.now,ready:gate.ready,
        online:navigator.onLine!==false,autoFollow,session,viewOffset:chartOffset});
      const loadedClose=intent.closeTime?bars.reduce((last,bar)=>{
        const at=bar?.[0],close=at+step;
        return Number.isSafeInteger(at)&&at>0&&Number.isSafeInteger(close)&&close<=gate.now&&
          (last===null||close>last)?close:last;
      },null):null;
      replyAdam(completed.symbol+' · '+completed.period+phrase('m',' dk')+' · '+completed.provider+'\n'+
        recheckReadinessCopy(check,{time:timeLabel,t:phrase,closeTime:intent.closeTime,loadedClose}));return;
    }
    if(intent.focus==='plan-direction'){
      const completed=lastCompletedAdamStudy,plan=completed?.origin??completed;
      const step=Number(plan?.period)*60,at=plan?.scan?.at,closed=plan?.closeTime;
      const direction=plan?.selection?.levels?.direction;
      if(!sameStudyMarket(completed)||!sameStudyMarket(plan)||plan.selection?.kind!=='conditional'||
        ![1,-1].includes(direction)||!Number.isSafeInteger(step)||step<=0||
        !Number.isSafeInteger(closed)||closed<=0||!Number.isSafeInteger(at)||at!==closed+step){
        replyAdam(phrase('No verified draft direction is recorded on this chart.',
          'Bu grafikte doğrulanabilir bir taslak yönü kayıtlı değil.'));return;
      }
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to check the saved draft direction.',
          'Kayıtlı taslak yönünü görmek için kaynak tekli grafiği aç.'));return;
      }
      const savedPeriod=plan.period+phrase(' min',' dk');
      const answer=[phrase('Saved conditional draft direction: ','Kayıtlı koşullu taslağın yönü: ')+
        (direction===1?phrase('Long (buy)','Alış (long)'):phrase('Short (sell)','Satış (short)'))+'.',
        phrase('Source interval: ','Kaynak zaman dilimi: ')+savedPeriod+'.'];
      if(String(loadedInterval)!==String(plan.period))answer.push(phrase(
        'The displayed interval is different; this is a past reference.',
        'Açık zaman dilimi farklı; bu bir geçmiş referans.'));
      answer.push(phrase('This is not a new signal, an entry confirmation, or an order.',
        'Bu, yeni sinyal, giriş teyidi veya emir değil.'));
      replyAdam(answer.join('\n'));return;
    }
    if(intent.focus==='plan-help'){
      const completed=lastCompletedAdamStudy,plan=completed?.origin??completed;
      if(!sameStudyMarket(completed)||!sameStudyMarket(plan)||plan.selection?.kind!=='conditional'||
        !plan.selection.levels||!/^\d+$/.test(String(plan.period))||Number(plan.period)<=0){
        replyAdam(phrase('No saved conditional draft on this chart.','Bu grafikte kayıtlı koşullu taslak yok.'));return;
      }
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to ask about this draft.',
          'Bu taslağı sormak için kaynak tekli grafiği aç.'));return;
      }
      const examples=[
        phrase('Summarize the previous plan','Son planı kısaca özetle'),
        phrase('Which chart interval was this plan prepared on?','Bu plan hangi zaman diliminde hazırlanmıştı?')
      ];
      const samePeriod=String(loadedInterval)===String(plan.period);
      if(samePeriod)examples.push(
        phrase('Which candle confirmed the plan?','Bu planı hangi mum tetikledi?'),
        phrase('Which candle touched the stop before confirmation?','Teyitten önce stopa hangi mumda değdi?'),
        phrase('Which candle showed the exit?','Çıkış hangi mumda görüldü?'),
        phrase('How many closed candles passed from confirmation to exit?','Teyitten sonra çıkışa kadar kaç mum geçti?')
      );
      const note=samePeriod?phrase('Outcome questions need verifiable closed candles.',
        'Sonuç soruları doğrulanabilir kapanmış mum gerektirir.'):
        phrase('For confirmation or outcome questions, return to the draft’s source interval: ',
          'Teyit ve sonuç soruları için taslağın kaynak zaman dilimine dön: ')+plan.period+phrase(' min.',' dk.');
      replyAdam(phrase('You can ask these about the saved draft:','Kayıtlı taslak için şunları sorabilirsin:')+
        '\n'+examples.map(q=>'• '+q).join('\n')+'\n'+note);return;
    }
    if(intent.focus==='plan-recap'){
      const completed=lastCompletedAdamStudy;
      if(!sameStudyMarket(completed)){
        replyAdam(phrase('There is no completed plan to summarize on this chart.','Bu grafikte özetlenecek tamamlanmış bir plan yok.'));return;
      }
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to recall its plan.','Planı hatırlamak için kaynak tekli grafiği aç.'));return;
      }
      const gate=studyGate();
      const current=Boolean(gate.ready&&completed.scope===studyScope()&&completed.revision===studyRevision()&&
        completed.key===studyDecisionKey(gate));
      replyAdam(studyRecapAnswer(completed,{currentPeriod:loadedInterval,current,t:phrase,
        price:n=>priceText(n,currentSymbol()[0],completed.selection?.levels?.entry)}));return;
    }
    if(intent.focus==='plot-status'){replyAdam(scenarioPlotStatus(previous));return;}
    if(!sameStudyMarket(previous)){
      replyAdam(phrase('Ask for a plan on this chart first.','Bu grafikte kontrol edilecek bir plan yok. Önce işlem önerisi iste.'));return;
    }
    if(intent.focus==='plan-freshness'){
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to compare its state.',
          'Durumu karşılaştırmak için kaynak tekli grafiği aç.'));return;
      }
      const gate=studyGate(),step=Number(loadedInterval)*60,row=bars.at(-1);
      const time=row?.[0],valid=Number.isSafeInteger(time)&&time>0&&time+step<=gate.now&&
        Number.isSafeInteger(step)&&step>0&&row.slice(1,5).length===4&&row.slice(1,5).every(Number.isFinite)&&
        row[2]>=Math.max(row[1],row[4])&&row[3]<=Math.min(row[1],row[4]);
      const gateNote=[phrase('Market closed.','Piyasa kapalı.'),phrase('Automatic refresh is paused.','Otomatik yenileme duraklatıldı.')].includes(gate.note)?gate.note:'';
      replyAdam(studyFreshnessAnswer(previous,{period:loadedInterval,scope:studyScope(),revision:studyRevision(),
        key:studyDecisionKey(gate),ready:gate.ready,lastClosed:valid?time:null,gateNote,t:phrase}));return;
    }
    if(intent.focus==='plan-closed-age'){
      if(String(loadedInterval)!==previous.period){
        replyAdam(phrase('Switch back to the source interval to count its closed candles: ',
          'Kapanmış mumlarını saymak için kaynak zaman dilimine dön: ')+previous.period+phrase(' min.',' dk.'));return;
      }
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to count its candle closes.',
          'Mum kapanışlarını saymak için kaynak tekli grafiği aç.'));return;
      }
      replyAdam(studyClosedAgeAnswer(previous,bars,{now:Date.now()/1000,t:phrase}));return;
    }
    if(intent.focus==='plan-source'){
      if(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready'){
        replyAdam(phrase('Open the original single chart to recall its plan.',
          'Planı hatırlamak için kaynak tekli grafiği aç.'));return;
      }
      const gate=studyGate();
      const current=Boolean(gate.ready&&previous.scope===studyScope()&&previous.revision===studyRevision()&&
        previous.key===studyDecisionKey(gate));
      replyAdam(studySourceAnswer(previous,{currentPeriod:loadedInterval,current,t:phrase}));return;
    }
    if(['plan-risk-distances','plan-level-basis','plan-trigger-distance','plan-trigger-quality'].includes(intent.focus)&&(!canUseChartTabs()||pairWorkspace?.isOpen()||byId('pair-compare')?.open||state!=='ready')){
      replyAdam(phrase('Open the original single chart to verify the plan levels.',
        'Plan seviyelerini doğrulamak için kaynak tekli grafiği aç.'));return;
    }
    if(intent.focus==='plan-trigger-quality'||intent.focus==='plan-trigger-distance'||intent.focus==='plan-level-basis'||intent.focus==='plan-risk-distances'||intent.focus==='wait'||intent.focus==='evidence'||intent.focus==='invalidation'||intent.focus==='filtered-options'||intent.focus==='scored-alternatives'){
      const gate=studyGate();
      if(!gate.ready||previous.scope!==studyScope()||previous.revision!==studyRevision()||
        previous.key!==studyDecisionKey(gate)){
        replyAdam(phrase('The previous decision is not current on this chart. Ask for a fresh analysis to check again.',
          'Önceki karar bu grafikte artık güncel değil. Yeniden kontrol etmek için yeni bir analiz iste.'));return;
      }
      replyAdam(intent.focus==='plan-trigger-quality'?studyTriggerQualityAnswer(previous,{t:phrase}):
        intent.focus==='plan-trigger-distance'?studyTriggerDistanceAnswer(previous,bars.at(-1),{now:gate.now,price:n=>priceText(n,currentSymbol()[0],previous.selection?.levels?.entry),t:phrase}):
        intent.focus==='plan-level-basis'?studyLevelBasisAnswer(previous,{part:intent.part,price:priceText,t:phrase}):
        intent.focus==='plan-risk-distances'?studyRiskDistanceAnswer(previous,{price:n=>priceText(n,currentSymbol()[0],previous.selection?.levels?.entry),t:phrase}):
        intent.focus==='evidence'?studyEvidenceAnswer(previous,{t:phrase}):
        intent.focus==='invalidation'?studyInvalidation(previous,{price:priceText,t:phrase}):
        intent.focus==='filtered-options'?studyFilteredOptions(previous,{t:phrase}):
        intent.focus==='scored-alternatives'?studyScoredAlternatives(previous,{t:phrase}):
        studyWaitingReason(previous,{price:priceText,time:timeLabel,t:phrase}));return;
    }
    if(intent.focus==='outcome'){
      const plan=previous.origin??previous;
      if(!sameStudyMarket(plan)||plan.selection?.kind!=='conditional'||!plan.selection.levels){
        replyAdam(phrase('No conditional draft to track on this chart.','Bu grafikte sonucu izlenebilecek koşullu taslak yok.'));return;
      }
      if(String(loadedInterval)!==plan.period){
        replyAdam(phrase('Switch back to the original chart interval: ','Sonucu kontrol etmek için taslağın ilk zaman dilimine dön: ')+plan.period+phrase(' min.',' dk.'));return;
      }
      if(!canUseChartTabs()||byId('pair-compare')?.open){
        replyAdam(phrase('Use the original single chart to check the result.','Sonucu kontrol etmek için taslağın tekli grafiğini aç.'));return;
      }
      const step=Number(plan.period)*60,now=Date.now()/1000;
      const closed=bars.filter(b=>b[0]+step<=now);
      const outcome=intent.dataReceipt?null:auditPrior(plan,closed,step,now);
      const result=intent.dataReceipt?auditDataCopy(inspectPriorWindow(plan,closed,step,now),step,{time:timeLabel,t:phrase}):
        intent.retestReceipt?auditRetestCopy(plan,outcome,closed,step,{time:timeLabel,t:phrase,
        price:n=>priceText(n,currentSymbol()[0],plan.selection.levels.entry)}):
        intent.exitReceipt?auditExitCopy(plan,outcome,closed,step,{time:timeLabel,t:phrase,requested:intent.exitReceipt,duration:intent.exitDuration,
        price:n=>priceText(n,currentSymbol()[0],plan.selection.levels.entry)}):
        intent.receipt?auditTriggerCopy(plan,outcome,closed,step,{time:timeLabel,t:phrase,whyPending:intent.whyPending,bodyOnly:intent.bodyOnly,wickClose:intent.wickClose,clearance:intent.clearance,now,
        price:n=>priceText(n,currentSymbol()[0],plan.selection.levels.entry)}):auditCopy(outcome,step,{time:timeLabel,t:phrase})||
        (closed.at(-1)?.[0]===plan.closeTime?
          phrase('No later closed candle is available on this chart.','Bu grafikte taslaktan sonraki kapanmış mum henüz yok.'):
          phrase('The outcome could not be verified.','Taslağın sonucu doğrulanamadı.'));
      const evidence=intent.window?auditWindowCopy(plan,outcome,closed,step,{time:timeLabel,t:phrase}):
        intent.evidence?auditEvidenceCopy(plan,outcome,closed,{t:phrase,question:intent.evidence}):'';
      replyAdam(plan.symbol+' · '+plan.period+phrase('m',' dk')+' · '+plan.provider+'\n'+result+(evidence?'\n'+evidence:'')+
        (closed.length?'\n'+phrase('Last available close: ','Eldeki son kapanış: ')+timeLabel(closed.at(-1)[0]+step):''));
      return;
    }
    if(!canUseChartTabs()||byId('pair-compare')?.open||navigator.onLine===false){
      replyAdam(phrase('Live data required.','Güncel veri olmadan planı doğrulayamam.'));return;
    }
    void runScenarioStudy({...currentChartTabScope(),interval:previous.period},previous.plot,false,previous.origin??previous,intent.focus);
    return;
  }
  if(intent.kind==='remove'){
    const removed=removeScenarioLayer();
    if(removed)draw();
    replyAdam(removed?phrase('Removed the plan.','İşlem çizimini kaldırdım.'):
      phrase('There is no plan drawing on this chart.','Bu grafikte işlem çizimi yok.'));return;
  }
  if(intent.kind==='repeat'){
    if(!previous||previous.removed||previous.scope!==studyScope()||previous.revision!==studyRevision()||
       previous.key!==studyDecisionKey(studyGate())){
      replyAdam(studyNotice());return;
    }
    intent={kind:'scan',plot:true,focus:previous.focus};
  }
  if(intent.kind!=='scan'){
    replyAdam(intent.kind==='period'?phrase('Choose one chart interval.','Tek bir grafik aralığı seç.'):
      phrase('Which single symbol should I compare? Try “XAU/USD trade plan”.',
        'Hangi sembolü inceleyeyim? Tek bir sembol yazabilirsin. Örneğin “XAU/USD işlem önerisi ver”.'));return;
  }
  const scope={symbol:intent.symbol??currentSymbol()[0],interval:intent.interval??String(loadedInterval),type:chartType};
  if(intent.focus==='read'&&intent.lens==='visible'){
    if(scope.symbol!==currentSymbol()[0]||scope.interval!==String(loadedInterval)){
      replyAdam(phrase('Open the requested chart first.','Önce okumamı istediğin grafiği aç.'));return;
    }
    intent={...intent,viewport:true};
  }
  if(intent.focus==='read'&&intent.lens==='full'&&(replayEnd!==null||source==='CSV'||!autoFollow||navigator.onLine===false||chartOffset>0)){
    if(scope.symbol!==currentSymbol()[0]||scope.interval!==String(loadedInterval)){
      replyAdam(phrase('Open the requested chart first.','Önce okumamı istediğin grafiği aç.'));return;
    }
    intent={...intent,viewport:true};
  }
  if(intent.focus==='read'&&(intent.viewport||chartOffset>0)&&scope.symbol===currentSymbol()[0]&&scope.interval===String(loadedInterval)){
    replyVisibleChartReading(scope,intent);return;
  }
  if(intent.focus==='read'&&navigator.onLine===false&&view==='bars'&&state==='ready'&&
     replayEnd===null&&uploadState!=='reading'&&!pairWorkspace?.isOpen?.()&&!byId('pair-compare')?.open&&
     bars.length&&['Kraken','biquote'].includes(source)&&scope.symbol===currentSymbol()[0]&&
     scope.interval===String(loadedInterval)&&scope.interval===String(byId('lens')?.value)){
    const window=!tracked&&adamVerifiedClosedChartWindow(chartFrame);
    const visible=window&&validVisibleReadingSample(bars.slice(window.first,window.last),
      {cadence:Number(scope.interval)*60,now:Date.now()/1000});
    replyAdam([phrase('No internet connection. I could not verify the live chart.',
      'İnternet bağlantısı yok. Canlı grafiği doğrulayamadım.'),
      intent.tour?phrase('I did not add a new drawing.','Yeni çizim yapmadım.'):'',
      visible?phrase('To check only the candles already on screen, ask “Read the visible candles”.',
        'Yalnız ekrandaki mumları kontrol etmem için “Ekrandaki mumları oku” yaz.'):''].filter(Boolean).join('\n'));return;
  }
  if(!canUseChartTabs()||!chartTabTarget(scope)||byId('pair-compare')?.open||navigator.onLine===false){
    replyAdam(intent.focus==='read'?phrase(
      'I could not analyze this view. Open one connected candle chart and try again.',
      'Bu görünümü analiz edemedim. Tek bir mum grafiği açıp tekrar dene.'):
      phrase('Use a connected, single live chart. No plan was calculated.',
        'Tek bir canlı grafik ve güncel veri gerekiyor. Plan hesaplamadım.'));return;
  }
  void runScenarioStudy(scope,intent.plot,false,null,intent.focus,intent);
}
async function runScenarioStudy(scope,plot,automatic=false,review=null,focus=null,options={}){
  const tourRequested=focus==='read'&&options.tour===true;
  const motionDisabled=tourRequested&&!motionAllowed();
  const backgroundAtStart=tourRequested&&!motionDisabled&&document.hidden;
  const tour=tourRequested&&!motionDisabled&&!backgroundAtStart;
  if(focus==='read')plot=tour;
  const controller=new AbortController(),task={dialogueJob:controller,matchingLocal:true,studyJob:true};
  chartQuestion=task;
  const active=()=>chartQuestion===task&&!controller.signal.aborted;
  const dock=chartReadingDock;
  const tell=(kind,msg)=>{if(!automatic)dock.response(kind,msg);};
  const study={plot,focus,tour,motionDisabled,backgroundAtStart,lens:options.lens,running:true,scope:null,revision:null,frame:null,visible:false};
  const prior=adamScenarioLayer;
  let raf;
  const restorePrior=()=>{if(adamScenarioLayer===study)adamScenarioLayer=prior;};
  const noteHidden=()=>{
    if(!document.hidden||!active())return;
    study.hiddenDuringTour=true;
    restorePrior();
  };
  const stopWatching=()=>{
    if(tour)document.removeEventListener('visibilitychange',noteHidden);
  };
  const abort=()=>{
    cancelAnimationFrame(raf);
    stopWatching();
    restorePrior();
  };
  if(tour)document.addEventListener('visibilitychange',noteHidden);
  controller.signal.addEventListener('abort',abort,{once:true});
  const fail=(message,kind='notice')=>{
    if(!active())return;
    abort();
    chartQuestion={workspaceReply:message,studyError:kind==='error'};
    draw();renderChartAnswer();
  };
  const changed=()=>fail(studyNotice());
  const after=fn=>{raf=requestAnimationFrame(ms=>{
    if(!active()){abort();return;}
    try{fn(ms);}catch(error){console.error('Study frame',error);fail(phrase('Comparison stopped.','Karşılaştırma durdu.'),'error');}
  });};
  try{
    tell('working',scope.symbol+phrase(' · Checking closed candles',' · Kapanmış mumlar kontrol ediliyor'));
    const same=currentSymbol()[0]===scope.symbol&&String(loadedInterval)===scope.interval;
    if(!same){
      const status=await preflightAdamChart(scope,controller.signal,()=>active()&&dock.isOpen());
      if(!active())return;
      if(status!=='ready'){
        fail(status==='changed'?studyNotice():scope.symbol+phrase(' · Could not verify candles. No other symbol was substituted.',
          ' · Mumlar doğrulanamadı. Başka sembolden seviye almadım.'),'error');return;
      }
    }
    if(!active()||currentSymbol()[0]!==scope.symbol||String(loadedInterval)!==scope.interval||!adamVerifiedTarget(scope)){
      changed();return;
    }
    if(chartOffset&&!automatic){chartOffset=0;hovered=null;keyboardCandle=null;render();}
    const gate=studyGate();
    if(!gate.ready){
      const reason=gate.note||phrase('Live data unavailable.','Canlı veri yok.');
      if(focus==='read'){
        const window=!tracked&&adamVerifiedClosedChartWindow(chartFrame);
        const visible=window&&validVisibleReadingSample(bars.slice(window.first,window.last),
          {cadence:Number(scope.interval)*60,now:gate.now});
        fail([scope.symbol+' · '+reason,options.tour?phrase(
          'I could not verify the live chart, so I did not add a drawing.',
          'Canlı grafiği doğrulayamadım; yeni çizim yapmadım.'):phrase(
          'I could not verify the live chart for analysis.',
          'Canlı grafiği analiz için doğrulayamadım.'),
          visible?phrase('To check only the candles already on screen, ask “Read the visible candles”.',
            'Yalnız ekrandaki mumları kontrol etmem için “Ekrandaki mumları oku” yaz.'):''].filter(Boolean).join('\n'));return;
      }
      fail(scope.symbol+' · '+reason+' '+phrase('No current plan.','Güncel plan çıkarmadım.'));return;
    }
    const {total:cost,horizon}=historicalSettings();
    const coverage=focus==='read'&&options.lens==='full'?fullReadingCoverage(bars.slice(-720),bars.length):null;
    const cadence=Number(scope.interval)*60;
    const scan=createScenarioScan(bars,{cadence,now:gate.now,cost,horizon});
    if(!scan){
      const block=coverage?scenarioReadDataBlock(bars,{cadence,now:gate.now}):null;
      const reason=scope.symbol+' · '+(!coverage?phrase(
        'Need 24 consecutive valid closes.','24 kesintisiz, geçerli mum kapanışı gerekiyor.'):
        block?.kind==='short'?phrase(
          'There are '+block.count+' valid closed candles; the technical reading needs 24 consecutive closes.',
          block.count+' geçerli kapanmış mum var; teknik okuma için 24 kesintisiz kapanış gerekiyor.'):
        block?.kind==='gap'?phrase('There is a time gap in the latest candles. I did not complete the technical reading.',
          'Son mumlar arasında zaman boşluğu var. Tam teknik okuma yapmadım.'):
        block?.kind==='unverified'?phrase('I could not verify part of the candle data. I did not complete the technical reading.',
          'Mum verilerinden bazılarını doğrulayamadım. Tam teknik okuma yapmadım.'):
        block?.kind==='stale'?phrase('The latest candle close is not current enough for the technical reading.',
          'Son mum kapanışı teknik okuma için yeterince güncel değil.'):
        phrase('I could not verify the full technical reading.','Tam teknik okumayı doğrulayamadım.'));
      const window=coverage&&!tracked?adamVerifiedClosedChartWindow(chartFrame):null;
      const visible=window&&validVisibleReadingSample(bars.slice(window.first,window.last),{cadence,now:gate.now});
      fail([reason,coverage&&tourRequested?phrase('I did not add a new drawing.','Yeni çizim yapmadım.'):'',
        visible?phrase('For a reading limited to the closed candles already on screen, ask “Read the visible candles”.',
          'Yalnız ekrandaki kapanmış mumları incelemem için “Ekrandaki mumları oku” yaz.'):''].filter(Boolean).join('\n'));
      return;
    }
    const closeTime=bars.at(-1)[0];
    if(review&&(!sameStudyMarket(review)||closeTime<review.closeTime)){changed();return;}
    Object.assign(study,{symbol:scope.symbol,provider:source,broker:chartBroker,period:scope.interval,closeTime});
    if(review)tell('working',phrase('Rechecking the previous plan','Önceki planı baştan kontrol ediyorum'));
    study.scope=studyScope();study.revision=studyRevision();study.dataRevision=marketRevision;
    const valid=()=>study.scope===studyScope()&&study.revision===studyRevision()&&studyGate().ready;
    const countCheck=()=>{if(!automatic)dock.recordVerified?.(study.scan.tests+
      phrase(' checks on closed candles',' kapanmış mum kontrolü'));};
    const complete=()=>{
      if(!active()||!valid()){changed();return;}
      const current=studyGate();
      if(study.key!==studyDecisionKey(current)){changed();return;}
      if(coverage){
        if(coverage.count!==study.scan.inputBars||!fullReadingMatches(coverage)){changed();return;}
        study.coverage=completeFullReadingEvidence(coverage,study.scan,'technical');
      }
      study.running=false;
      const drawn=plot&&!study.hiddenDuringTour&&!study.motionStoppedDuringTour;
      if(drawn&&!study.visible){fail(phrase('Chart drawing could not be verified.','Çizimi bu grafikte doğrulayamadım.'));return;}
      if(tour){
        restorePrior();
        study.plot=false;study.frame=null;draw();
      }
      if(!automatic&&drawn)dock.recordVerified?.(phrase('Chart overlay rendered','Çizim grafikte doğrulandı'));
      if(tour&&drawn)study.animationCompleted=true;
      stopWatching();
      controller.signal.removeEventListener('abort',abort);
      if(automatic&&prior?.scope===study.scope)study.origin=prior.origin??prior;
      if(focus!=='read')lastCompletedAdamStudy=study;
      chartQuestion={comparisonStudy:study};
      renderChartAnswer();
    };
    let started=null,phase='';
    function animate(ms){
      if(!valid()){changed();return;}
      const current=studyGate();
      if(study.key!==studyDecisionKey(current)){changed();return;}
      const motion=motionAllowed();
      if(tour){
        noteHidden();
        if(study.hiddenDuringTour){complete();return;}
        if(!motion){study.motionStoppedDuringTour=true;complete();return;}
      }
      started??=ms;
      study.frame=scenarioFrame(ms-started,motion&&!document.hidden,study.scan,tour,study.lens==='full');
      const frame=study.frame;
      if(phase!==frame.phase){
        phase=frame.phase;
        if(phase==='context')tell('drawing',phrase('Tracing SMA20 and structure','SMA20 ve fiyat yapısı çiziliyor'));
        if(phase==='range')tell('drawing',phrase('Checking the close against the prior 20 bars','Son kapanış önceki 20 mumla karşılaştırılıyor'));
        if(phase==='depth')tell('drawing',phrase('Reviewing the full range and repeated pivots','Tüm aralık ve tekrarlanan dönüşler inceleniyor'));
        if(phase==='rule')tell('drawing',phrase('Comparing eight setups','Sekiz senaryo karşılaştırılıyor'));
        if(phase==='levels')tell('drawing',study.selection.levels?phrase('Marking the levels','Seviyeler işaretleniyor'):
          phrase('Marking the range','Fiyat bandı işaretleniyor'));
      }
      if(tour&&frame.phase==='done'){complete();return;}
      study.visible=false;
      draw();
      if(frame.phase==='done')complete();else after(animate);
    }
    let lastProgress=-1;
    function process(){
      if(!valid()){changed();return;}
      const step=scan.advance(motionAllowed()?32:96);
      const progress=Math.floor(step.progress*3);
      if(lastProgress!==progress&&!step.done){
        lastProgress=progress;tell('working',step.scanned+phrase(' windows · ',' pencere · ')+step.tests+phrase(' checks',' kontrol'));
      }
      if(!step.done){after(process);return;}
      study.scan=step.result;
      const latest=studyGate();
      study.key=studyDecisionKey(latest);
      study.selection=focus==='read'?{kind:'read',levels:null}:scenarioSelection(study.scan,latest);
      if(options.recheck){
        const old=options.recheck;
        if(old.scope!==study.scope||old.closeTime>study.closeTime){changed();return;}
        const fresh=study.closeTime>old.closeTime;
        const revised=!fresh&&(JSON.stringify(old.scan.window)!==JSON.stringify(study.scan.window)||
          JSON.stringify(old.scan.depth)!==JSON.stringify(study.scan.depth)||JSON.stringify(old.scan.reading)!==JSON.stringify(study.scan.reading));
        study.recheck=phrase('Rechecked','Yeniden kontrol ettim')+' · '+
          (fresh?phrase('New close','Yeni kapanış'):revised?phrase('Same close, revised candles','Aynı kapanış, düzeltilen mumlar'):
            phrase('Same close','Aynı kapanış'));
      }
      const prices=studyLevels(study.selection);
      if(new Set(prices.map(n=>priceText(n))).size!==prices.length)study.selection={kind:'hold',levels:null};
      if(review){
        study.revised=review.selection.kind!==study.selection.kind||review.selection.mode!==study.selection.mode||
          review.selection.levels?.direction!==study.selection.levels?.direction||
          studyLevels(review.selection).some((v,i)=>priceText(v)!==priceText(studyLevels(study.selection)[i]));
        study.audit=auditPrior(review,bars,Number(scope.interval)*60,latest.now);
        study.review=studyReviewAnswer(review,study,{price:priceText,time:timeLabel,t:phrase});
      }
      countCheck();
      if(tour)noteHidden();
      if(!plot||study.hiddenDuringTour){complete();return;}
      if(!automatic)dock.showChart({protectDraft:true});
      adamScenarioLayer=study;
      tell('drawing',phrase('Tracing the closed candles','Kapanışlar grafikte izleniyor'));
      after(animate);
    }
    after(process);
  }catch(error){
    if(active()){console.error('Study unavailable',error);fail(scope.symbol+phrase(' · Data unavailable. No plan.',' · Veri alınamadı. Plan çıkarmadım.'),'error');}
  }
}
function studyAnimationNotice(study){
  if(study.motionStoppedDuringTour)return phrase('Animations were turned off before the chart animation finished.',
    'Grafik animasyonu tamamlanmadan hareket ayarı kapatıldı.');
  if(study.motionDisabled)return phrase('Animations are off in this view, so I gave the analysis as text.',
    'Bu görünümde animasyonlar kapalı olduğu için analizi yazıyla verdim.');
  if(study.backgroundAtStart)return phrase(
    'The tab was in the background when analysis began, so I did not animate the chart. Ask “Analyze” again with the tab in front to see the drawing.',
    'Analiz başladığında sekme arka plandaydı, bu yüzden grafiğe çizmedim. Çizimi görmek için sekme öndeyken yeniden “Analiz et” yaz.');
  if(study.hiddenDuringTour)return phrase(
    'The chart animation was interrupted when the tab went into the background. To see it in full, ask “Analyze” again with the tab in front.',
    'Sekme arka plana geçtiği için grafik animasyonu yarıda kaldı. Tamamını görmek için sekme öndeyken yeniden “Analiz et” yaz.');
  return '';
}
function currentStudyAnswer(study){
  if(study.removed)return {text:studyNotice()};
  if(study===adamScenarioLayer&&studyProjection()?.reference&&
      (study.scope!==studyScope()||chartOffset)){
    return {text:[study.symbol+' · '+study.period+phrase('m',' dk')+' · '+study.provider,
      phrase('Previous plan, not a confirmed signal in this view.',
        'Önceki plan. Bu görünümde teyitli, güncel bir sinyal değil.'),
      phrase('Write “Are you sure?” to check it again on its original interval.',
        'İlk zaman diliminde yeniden kontrol etmek için “Emin misin?” yaz.')].join('\n')};
  }
  if(study.scope!==studyScope())return {text:studyNotice()};
  const gate=studyGate();
  if(!gate.ready)return {text:chartOffset?phrase('Return to the latest candle to see the plan.','Plan için son muma dön.'):
    (gate.note||studyNotice())+' '+phrase('Plan paused.','Plan duraklatıldı.')};
  if(study.revision!==studyRevision()||study.key!==studyDecisionKey(gate)){
    if(study.plot&&study===adamScenarioLayer&&!study.queued){
      study.queued=true;
      queueMicrotask(()=>{
        study.queued=false;
        if(chartQuestion?.comparisonStudy!==study||study!==adamScenarioLayer||study.scope!==studyScope()||
          !studyGate().ready||document.hidden||chartReadingDock?.isPreparing?.()||byId('question-form').hasAttribute('data-adam-busy'))return;
        void runScenarioStudy(currentChartTabScope(),true,true,null,study.focus);
      });
    }
    return {text:studyNotice()};
  }
  if(studyStopTouched(study))return {text:study.symbol+' · '+study.period+phrase('m · Wait',' dk · Bekle')+'\n'+
    phrase('The live candle reached the draft stop before confirmation. The plan is paused until a closed-candle review.',
      'Teyit gelmeden açık mum stop sınırına ulaştı. Taslak duraklatıldı. Kapanışta yeniden kontrol et.')};
  const answer=studyAnswer(study.scan,study.selection,{focus:study.focus,lens:study.lens,symbol:currentSymbol()[0],interval:loadedInterval,source,gate,price:priceText,time:timeLabel,t:phrase});
  if(study.coverage)answer.text=fullReadingCoverageCopy(study.coverage)+'\n'+answer.text;
  const animation=studyAnimationNotice(study);
  if(animation)answer.text+='\n'+animation;
  if(study.recheck)answer.text=study.recheck+'\n'+answer.text;
  if(study.review){
    const compact=study.focus==='fx'||study.focus==='explain';
    const [stamp,...notes]=study.review.text.split('\n');
    const changed=study.audit||study.revised;
    answer.text=(compact&&!changed?stamp:study.review.text)+'\n'+answer.text;
    answer.details=[compact&&!changed?notes.join('\n'):'',study.review.details,answer.details].filter(Boolean).join('\n');
  }
  return answer;
}

function liveAdamScenarioProof(input=chartDecisionInput(),status=describeChartDecision(input,phrase)){
  if(view!=='bars'||state!=='ready'||source==='CSV'||replayEnd!==null||chartOffset)return null;
  const scope=JSON.stringify([currentSymbol()[0],String(loadedInterval),source,chartBroker,currentChartLevelMode(),input.planMode]);
  return adamScenarioProof({scope,status,decision:input.decision,closedBar:revealed().at(-1),
    validUntil:input.validUntil,now:input.now});
}
function adamSameScenarioDrawing(text){
  if(!chartReadingDock?.isOpen()||chartQuestion?.intent!=='levels')return false;
  text=correctChartText(text);
  const normalized=normalizeAdam(text);
  if(readAdamChartClarification(text)!=='draw'&&
    !/^(?:bunu|onu|aynisini|bu senaryoyu|bu plani)(?: tekrar| yeniden)?(?: grafikte| grafige)? (?:ciz|isaretle|goster|ekle)$/.test(normalized))return false;
  const result=adamScenarioProofResult(chartQuestion.spokenScenario,liveAdamScenarioProof());
  if(result!=='same'){
    const reason=result==='missing'?phrase('No confirmed scenario was shared to draw.',
      'Çizilecek teyitli bir senaryo paylaşılmadı.'):phrase('The previous scenario is no longer verified on this chart.',
      'Önceki senaryo bu grafikte artık doğrulanmıyor.');
    replyAdam(reason+' '+phrase('Ask for a fresh check; nothing was drawn.',
      'Yeniden analiz iste. Grafiğe bir şey çizmedim.'));
    return true;
  }
  chartQuestion={...chartQuestion,plot:true,focusWhenReady:true,reuseScenario:true};
  draw();renderChartAnswer(undefined,{afterDraw:true});return true;
}

byId('question-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const rawMessage=byId('question-input').value;
  const submitted = chartReadingDock?.isOpen()?(chartReadingDock.commandText?.(rawMessage)??rawMessage):rawMessage;
  const scopedAction=chartReadingDock?.isOpen()?readWorkspaceAction(submitted):null;
  const checkedDrawingSelection=['drawing-tool-select-check','drawing-pending-undo'].includes(scopedAction?.id)?adamVerifiedDrawingSelection():null;
  const axisLabelStepScope=scopedAction?.id==='axis-label-size-step'?adamAppearanceEditSnapshot():null;
  const displayZoneScope=scopedAction?.id==='appearance'&&scopedAction.key==='zone'?adamAppearanceEditSnapshot():null;
  const retryOwner=scopedAction?.id==='chart-retry'?adamChartRetryOwner():null;
  const autoRefreshOwner=scopedAction?.id==='auto-refresh-set'?adamAutoRefreshEditOwner():null;
  const panelCloseScope=scopedAction?.id==='side-panel-close'?adamSidePanelCloseScope(scopedAction.panel):null;
  const fullscreenExitScope=scopedAction?.id==='chart-fullscreen-exit'?adamFullscreenExitScope():null;
  const wideChartScope=scopedAction?.id==='chart-wide-set'?adamWideChartScope():null;
  const chartHeightScope=scopedAction?.id==='chart-height-set'?adamChartHeightScope():null;
  const replaySpeedScope=scopedAction?.id==='replay-speed-set'?adamReplaySpeedScope():null;
  const loadedEdgeActions=['chart-oldest-loaded','chart-newest-loaded'];
  const loadedEdgeScope=loadedEdgeActions.includes(scopedAction?.id)?adamLoadedEdgeScope():null;
  const relativePanScope=scopedAction?.id==='chart-relative-pan'?adamRelativePanScope():null;
  const horizontalZoomScope=['chart-horizontal-reset','chart-horizontal-set'].includes(scopedAction?.id)?adamHorizontalResetScope():null;
  const priceAxisEditScope=scopedAction?.id==='chart-price-axis-set'?adamPriceAxisEditScope():null;
  const utcPanScope=scopedAction?.id==='closed-candle-utc-pan'?adamUtcPanScope(scopedAction):null;
  const execute=()=>{
  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage)){runAdamClearChart();return;}
  // Route exact FX questions before general chart questions such as
  // “kırılım var mı?”. Plan requests keep their own review flow.
  if(chartReadingDock?.isOpen()&&(submitted==='FX kontrol'||submitted==='FX geri test')){
    answerAdamFx(submitted==='FX kontrol'?'review':'retest');return;
  }
  const fxPrior=chartQuestion?.fxReceipt??chartQuestion?.watchLevel?.fxReceipt;
  if(fxPrior&&chartReadingDock?.isOpen()&&/^(?:adam +)?(?:emin ?misin|tekrar (?:bak|kontrol et)|bir daha bak|yeniden kontrol et|are you sure|recheck)\??$/i.test(
    rawMessage.trim().toLocaleLowerCase('tr').replaceAll('ı','i'))){
    answerAdamFx('review',fxPrior);return;
  }
  const tradeStudyRequest=chartReadingDock?.isOpen()?studyRequest(rawMessage):null;
  if(tradeStudyRequest){runScenarioRequest(tradeStudyRequest);return;}
  const indicatorTalk=chartReadingDock?.isOpen()?readIndicatorDialogue(rawMessage,Boolean(chartQuestion?.indicatorDialogue)):null;
  if(indicatorTalk){answerIndicatorDialogue(indicatorTalk);return;}
  if(chartReadingDock?.isOpen()&&(submitted==='FX hesap yöntemi'||submitted==='FX mesafe')){
    answerAdamFx(submitted==='FX hesap yöntemi'?'method':'distance');return;
  }
  const sloped=chartReadingDock?.isOpen()?readAdamWatchLevelIntent(submitted):null;
  if(sloped?.kind==='slopedChannel'){
    const q={request:sloped,proof:readAdamActiveWatch(sloped),original:submitted.trim()};
    chartQuestion={watchLevel:q};
    if(q.proof?.levels.length)openAdamActiveWatch(q);else renderChartAnswer();
    return;
  }
  const exactDrawingName=chartReadingDock?.isOpen()?readAdamSavedDrawingIntent(submitted,normalizeAdam):null;
  if(['provide-name','restore-choice'].includes(exactDrawingName?.kind)){runAdamSavedDrawing(exactDrawingName);return;}
  const explanation=chartReadingDock?.isOpen()?readAdamCommandExplanation(submitted):null;
  if(explanation){
    runAdamDialogue({issue:'explain-command',explanation});return;
  }
  const readOnlyStudy=chartReadingDock?.isOpen()?readAdamReadOnlyStudy(submitted):null;
  if(readOnlyStudy){runAdamReadOnlyStudy(readOnlyStudy);return;}
  const qualifiedRemoval=chartReadingDock?.isOpen()?readAdamRemovalQualifier(submitted):null;
  if(qualifiedRemoval){runAdamDialogue({issue:qualifiedRemoval});return;}
  if(chartReadingDock?.isOpen()&&hasSplitAdamNegation(submitted)){
    runAdamDialogue({issue:'negated'});return;
  }
  const metalCatalog=chartReadingDock?.isOpen()?readAdamMetalCatalog(submitted):null;
  if(metalCatalog){replyAdam(adamMetalCatalogAnswer(metalCatalog));return;}
  if(chartReadingDock?.isOpen()&&isAdamAlertRemoval(submitted)){
    runAdamAlertRemoval(submitted);return;
  }
  const candleChoice=chartReadingDock?.isOpen()&&chartQuestion?.candleComparisonChoice?
    readAdamCandleComparisonChoice(submitted):null;
  if(candleChoice){
    if(chartQuestion.candleComparisonChoice!==adamCandlePairChoiceKey()){
      replyAdam(phrase('The chart or the two candles changed. Ask for a new comparison.',
        'Grafik veya karşılaştırılacak mumlar değişti. Karşılaştırmayı yeniden iste.'));return;
    }
    answerAdamClosedCandle('',candleChoice);return;
  }
  const checkedLayerEdit=chartReadingDock?.isOpen()?readAdamLayerCheckSequence(submitted):null;
  if(checkedLayerEdit){
    const {id,enabled}=checkedLayerEdit,control=activeAdamLayerControl(id),status=currentAdamNamedLayerStatus(id);
    if(status.kind==='unavailable'){
      chartQuestion={namedLayerStatus:{id,status}};renderChartAnswer();return;
    }
    if(control.before===enabled){
      chartQuestion={actionReceipt:status.name+(enabled?phrase(' is already on.',' zaten açık.'):phrase(' is already off.',' zaten kapalı.')),
        namedLayerStatus:{id,status}};
    }else chartQuestion={layerCommand:{id,enabled,scope:control.scope,before:control.before,name:status.name,
      original:submitted.trim(),owner:chartTabOwner(),checkAfter:true}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamCustomSetupQuestion(submitted)){
    chartQuestion={customSetupAnswer:currentAdamCustomSetup()};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamLayerStatusFollowup(submitted)){
    const prior=chartQuestion?.namedLayerStatus;
    if(!prior||prior.status.kind==='unavailable'){
      replyAdam(phrase('What should I check? Name it so I do not guess.','Neyin durumunu kontrol edeyim? Adını yazarsan doğru yeri kontrol ederim.'));return;
    }
    const status=currentAdamNamedLayerStatus(prior.id);
    if(status.owner!==prior.status.owner){
      replyAdam(phrase('The chart changed. Name the indicator to check on this chart.',
        'Grafik değişti. Bu grafikte hangi göstergeyi kontrol edeyim?'));return;
    }
    chartQuestion={namedLayerStatus:{id:prior.id,status}};
    renderChartAnswer();return;
  }
  const statusLayer=chartReadingDock?.isOpen()?readAdamLayerStatus(submitted):null;
  if(statusLayer){
    chartQuestion={namedLayerStatus:{id:statusLayer,status:currentAdamNamedLayerStatus(statusLayer)}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamCandleStateQuestion(submitted)){
    answerAdamCandleState();return;
  }
  const closeCorrection=chartReadingDock?.isOpen()?readAdamCloseCorrection(submitted):null;
  if(closeCorrection){answerAdamClosedCandle('',closeCorrection);return;}
  if(chartReadingDock?.isOpen()&&readAdamDataTimingQuestion(submitted)){
    answerAdamDataTiming();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamChartIdentityQuestion(submitted)){
    chartQuestion={chartIdentityAnswer:currentAdamChartIdentity()};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamLiveQuoteQuestion(submitted)){
    const paired=Boolean(pairWorkspace?.isOpen());
    const tick=paired?null:currentLiveQuote();
    chartQuestion={liveQuoteAnswer:{symbol:currentSymbol()[0],feed:source,key:liveScopeKey(),paired,
      quote:tick?{price:tick.price,timestamp:tick.timestamp}:null}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamAlertConfirmation(submitted)){
    const q=chartQuestion?.alertPreview,context=currentAdamAlertStatus();
    const result=q?evaluateAdamAlertDraft(q.request,context.scope,context.status):null;
    chartQuestion={alertConfirmation:pairWorkspace?.isOpen()?{kind:'changed'}:confirmAdamAlert(q,context,priceAlarmPanel,result)};
    renderChartAnswer();return;
  }
  const journalAccess=chartReadingDock?.isOpen()?readAdamJournalAccess(submitted,normalizeAdam):null;
  if(journalAccess){runAdamJournalAccess(journalAccess);return;}
  const workshopRun=chartReadingDock?.isOpen()?readAdamWorkshopRun(submitted,normalizeAdam):null;
  if(workshopRun){void runAdamWorkshop(workshopRun,submitted);return;}
  const tabCommand=chartReadingDock?.isOpen()?readAdamChartTab(submitted,normalizeAdam):null;
  if(tabCommand){void runAdamChartTab(tabCommand);return;}
  const archiveCommand=chartReadingDock?.isOpen()?readAdamArchiveCsv(submitted,normalizeAdam):null;
  if(archiveCommand){void runAdamArchiveCsv(archiveCommand);return;}
  const csv=chartReadingDock?.isOpen()?readAdamCandleCsvIntent(submitted,normalizeAdam):null;
  if(csv){runAdamCandleCsv(csv);return;}
  if(chartReadingDock?.isOpen()&&isAdamAnchorFailureQuestion(submitted)){explainAdamAnchorFailure();return;}
  if(chartReadingDock?.isOpen()&&isAdamAnchorVisibilityQuestion(submitted)){explainAdamAnchorVisibility();return;}
  if(chartReadingDock?.isOpen()&&isAdamAnchorDetailQuestion(submitted)){explainAdamAnchorDetails();return;}
  if(chartReadingDock?.isOpen()&&isAdamDrawingKeepAmbiguous(submitted)){clarifyAdamDrawingKeep();return;}
  const anchorVisibilityEdit=chartReadingDock?.isOpen()?readAdamOwnAnchorVisibilityEdit(submitted):null;
  if(anchorVisibilityEdit){runAdamOwnAnchorVisibilityEdit(anchorVisibilityEdit);return;}
  const anchor=chartReadingDock?.isOpen()?readAdamAnchorDrawing(submitted):null;
  if(anchor){runAdamAnchorDrawing(anchor);return;}
  if(adamSameScenarioDrawing(submitted))return;
  if(chartReadingDock?.isOpen()&&chartQuestion?.study&&runAdamReferencedStudyDrawing(submitted,true))return;
  const saved=chartReadingDock?.isOpen()?readAdamSavedDrawingIntent(submitted,normalizeAdam):null;
  if(saved){runAdamSavedDrawing(saved);return;}
  const drawingOwner=chartReadingDock?.isOpen()?readAdamDrawingOwnership(submitted,normalizeAdam):null;
  if(drawingOwner){
    chartQuestion={drawingOwnershipAnswer:{group:drawingOwner,snapshot:adamDrawingOwnershipSnapshot(drawingOwner)}};
    renderChartAnswer();return;
  }
  const customPeriods=chartReadingDock?.isOpen()?readAdamCustomPeriods(submitted):null;
  if(customPeriods){runAdamCustomPeriods(customPeriods,submitted);return;}
  const indicatorPreset=chartReadingDock?.isOpen()?readAdamIndicatorPreset(submitted):null;
  if(indicatorPreset){runAdamIndicatorPreset(indicatorPreset,submitted);return;}
  const indicatorFavorite=chartReadingDock?.isOpen()?readAdamIndicatorFavorite(submitted):null;
  if(indicatorFavorite){
    chartQuestion={workspaceReply:runAdamIndicatorFavorite(indicatorFavorite)};
    renderChartAnswer();return;
  }
  const drawingTool=chartReadingDock?.isOpen()?readAdamChartObject(submitted):null;
  if(drawingTool){
    const before=marketDrawings.get();
    const sameScope=view==='bars'&&state==='ready'&&replayEnd===null&&
      String(byId('lens').value)===String(loadedInterval)&&!pairWorkspace?.isOpen()&&before.scope&&
      before.scope===marketDrawingScope({kind:view,status:state,source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker});
    const alreadyChosen=Boolean(sameScope&&before.mode===drawingTool.id);
    const chosen=Boolean(sameScope&&drawingTools&&(alreadyChosen||drawingTools.chooseMode(drawingTool.id,{focus:false})));
    const notePending=chosen&&drawingTool.id==='text'&&!alreadyChosen;
    chartQuestion={drawingObject:{object:drawingTool,chosen,notePending,remaining:alreadyChosen?
      Math.max(1,drawingTool.points-(before.anchors?.length??0)):drawingTool.points},
      focusWhenReady:chosen&&!notePending};
    renderChartAnswer();return;
  }
  const direct=chartReadingDock?.isOpen()?readWorkspaceAction(correctChartText(submitted)):null;
  if(scopedAction?.id==='closed-candle-utc-pan'||direct?.id==='closed-candle-utc-pan'){
    replyAdam(runAdamUtcPan(scopedAction,utcPanScope));return;
  }
  if(['latest-closed-display-time','recent-closed-candle-list','closed-candle-utc','closed-candle-utc-diagnosis','closed-candle-utc-format','closed-candle-utc-range','closed-candle-utc-summary','closed-candle-utc-gaps','closed-candle-anchored-summary','closed-candle-range-format',
    'closed-candle-range-order'].includes(scopedAction?.id)){
    replyAdam(runAdamWorkspace(scopedAction));return;
  }
  if(scopedAction?.id==='chart-price-axis-set-invalid'){
    replyAdam(phrase('Write two unambiguous prices, lower first, without thousands separators.',
      'Binlik ayırıcı kullanmadan iki açık fiyat yaz; küçük olan önce gelsin.'));return;
  }
  if(scopedAction?.id==='chart-price-axis-set'||direct?.id==='chart-price-axis-set'){
    replyAdam(runAdamPriceAxisEdit(scopedAction,priceAxisEditScope));return;
  }
  // Exact read-only intents keep Turkish suffixes that generic typo correction can remove.
  // Mutations continue through their own verified routes below.
  if(['chart-horizontal-limits','chart-window-capacity','chart-window-time-gaps','window-candle-extrema','price-axis-range','price-scale-status','appearance-default-status','appearance-color-help','axis-label-size-limits','appearance-zone-options',
    'auto-refresh-status'].includes(scopedAction?.id)){
    replyAdam(runAdamWorkspace(scopedAction));return;
  }
  if(['chart-horizontal-reset','chart-horizontal-set'].some(id=>scopedAction?.id===id||direct?.id===id)){
    replyAdam(runAdamHorizontalZoom(horizontalZoomScope,scopedAction));return;
  }
  if(scopedAction?.id==='chart-relative-pan'||direct?.id==='chart-relative-pan'){
    replyAdam(runAdamRelativePan(scopedAction,relativePanScope));return;
  }
  if(['chart-oldest-loaded','chart-newest-loaded'].some(id=>scopedAction?.id===id||direct?.id===id)){
    replyAdam(runAdamLoadedEdge(loadedEdgeScope,(scopedAction??direct)?.id==='chart-newest-loaded'));return;
  }
  if(scopedAction?.id==='replay-speed-set'||direct?.id==='replay-speed-set'){
    replyAdam(runAdamReplaySpeedEdit(scopedAction?.id==='replay-speed-set'?scopedAction.ms:null,replaySpeedScope));return;
  }
  if(scopedAction?.id==='chart-height-set'||direct?.id==='chart-height-set'){
    if(scopedAction?.id!=='chart-height-set'){
      replyAdam(phrase('Send only the explicit height command. Nothing changed.',
        'Yalnız grafik yüksekliği komutunu yaz. Ayara dokunmadım.'));return;
    }
    replyAdam(runAdamChartHeightEdit(scopedAction.value,chartHeightScope));return;
  }
  if(scopedAction?.id==='chart-wide-set'||direct?.id==='chart-wide-set'){
    replyAdam(runAdamWideChartEdit(scopedAction?.id==='chart-wide-set'?scopedAction.value:null,wideChartScope));return;
  }
  if(scopedAction?.id==='chart-fullscreen-exit'||direct?.id==='chart-fullscreen-exit'){
    if(scopedAction?.id!=='chart-fullscreen-exit'){
      replyAdam(phrase('To exit chart fullscreen, send just that command.',
        'Grafiği tam ekrandan çıkarmak için yalnız o komutu yaz.'));return;
    }
    void runAdamFullscreenExit(fullscreenExitScope);return;
  }
  if(scopedAction?.id==='side-panel-close-denied'||direct?.id==='side-panel-close-denied'){
    replyAdam(phrase('I did not close a panel. Send the name of just one panel to close.',
      'Panel kapatmadım. Kapatmak istediğin tek panelin adını yaz.'));return;
  }
  if(scopedAction?.id==='side-panel-close'||direct?.id==='side-panel-close'){
    if(scopedAction?.id!=='side-panel-close'){
      replyAdam(phrase('I did not close a panel. Name it explicitly.','Panel kapatmadım. Adını açıkça yaz.'));return;
    }
    replyAdam(runAdamSidePanelClose(scopedAction.panel,panelCloseScope));return;
  }
  if(scopedAction?.id==='auto-refresh-denied'||direct?.id==='auto-refresh-denied'){
    replyAdam(phrase('I did not change automatic refresh. To change it, send only that command.',
      'Otomatik yenilemeye dokunmadım. Değiştirmek için yalnız o komutu gönder.'));return;
  }
  if(scopedAction?.id==='auto-refresh-set'||direct?.id==='auto-refresh-set'){
    if(scopedAction?.id!=='auto-refresh-set'){
      replyAdam(phrase('I could not verify the refresh command. Nothing was changed.',
        'Yenileme komutunu doğrulayamadım. Ayara dokunmadım.'));return;
    }
    replyAdam(runAdamAutoRefreshEdit(scopedAction.value,autoRefreshOwner));return;
  }
  if(direct?.id==='chart-retry-denied'){
    replyAdam(phrase('I did not retry the chart. For a single retry, ask “Retry this chart”.',
      'Grafiği yeniden yüklemedim. Tek başına yeniden denemek için “Bu grafiği tekrar dene” yaz.'));return;
  }
  if(direct?.id==='chart-retry'){
    void runAdamChartRetry(retryOwner);return;
  }
  if((scopedAction?.id==='appearance'&&scopedAction.key==='zone')||(direct?.id==='appearance'&&direct.key==='zone')){
    replyAdam(runAdamWorkspace({id:'appearance-zone-verified',value:scopedAction?.value,initial:displayZoneScope}));return;
  }
  if(scopedAction?.id==='axis-label-size-step'||direct?.id==='axis-label-size-step'){
    replyAdam(runAdamWorkspace({...scopedAction,id:'axis-label-size-step',initial:axisLabelStepScope}));return;
  }
  if(scopedAction?.id==='appearance-default-one'||direct?.id==='appearance-default-one'){
    replyAdam(scopedAction?.id==='appearance-default-one'?runAdamWorkspace(scopedAction):phrase(
      'Name exactly one setting to restore. I did not change any settings.',
      'Varsayılana döndürülecek tek ayarı açıkça yaz. Ayarlara dokunmadım.'));return;
  }
  const exactColor=scopedAction?.id==='appearance'&&['gridColor','axisText','axisBackground'].includes(scopedAction.key);
  const repairedColor=direct?.id==='appearance'&&['gridColor','axisText','axisBackground'].includes(direct.key);
  if(exactColor||repairedColor){
    replyAdam(exactColor?runAdamWorkspace(scopedAction):phrase(
      'Use an exact supported color name or a six-digit hex color. I did not change it.',
      'Desteklenen bir renk adı ya da altı basamaklı renk kodu yaz. Rengi değiştirmedim.'));return;
  }
  if(['drawing-tool-select-check','drawing-pending-undo'].includes(scopedAction?.id)){
    chartQuestion={workspaceReply:runAdamWorkspace({...scopedAction,initial:checkedDrawingSelection})};
    renderChartAnswer();return;
  }
  if(['manual-drawing-lock-status','manual-drawing-hidden-status','drawing-tool-selected-help','drawing-tool-catalog','drawing-tool-named-help','drawing-tool-compare','drawing-pending-points'].includes(scopedAction?.id)){
    chartQuestion={workspaceReply:runAdamWorkspace(scopedAction)};
    renderChartAnswer();return;
  }
  if(direct&&direct.id!=='period'){
    chartQuestion={workspaceReply:runAdamWorkspace(direct)};
    renderChartAnswer();return;
  }
  const dialogue=chartReadingDock?.isOpen()?chartReadingDock.workspace?.interpret?.(submitted):null;
  if(dialogue&&(dialogue.steps||dialogue.action||dialogue.issue)){runAdamDialogue(dialogue);return;}
  const input=dialogue?.text??submitted;
  if(!input.trim())return;
  const key = marketSearchKey(input);
  const tokens = input.split(/[^\p{L}\p{N}]+/u).map(marketSearchKey);
  if(chartReadingDock?.isOpen()){
    const matchPair=readAdamMarketCompare(input);
    if(matchPair){
      const active=currentSymbol()[0];
      const requested=matchPair.targets.map(target=>readAdamMarketSwitch(target+' ac'));
      if(requested.some(x=>x?.kind!=='resolved')){
        chartQuestion={workspaceReply:phrase('Which exact two symbols should I compare?','Hangi iki sembolü karşılaştırayım?')};
        renderChartAnswer();return;
      }
      const names=requested.map(x=>x.instrument.name);
      if(names.length&&(!names.includes(active)||names[0]===names[1])){
        chartQuestion={workspaceReply:phrase('Open one of the two distinct symbols on the main chart first.',
          'Önce iki farklı sembolden birini ana grafikte aç.')};
        renderChartAnswer();return;
      }
      const peer=names.find(name=>name!==active)||pairChoice||peerSymbol()[0];
      const instrument=instrumentsByName.get(peer);
      if(!instrument||peer===active||view!=='bars'||source==='CSV'||replayEnd!==null||state!=='ready'){
        chartQuestion={workspaceReply:phrase('A second market is not available on this chart.','Bu grafikte karşılaştırılabilir ikinci piyasa yok.')};
        renderChartAnswer();return;
      }
      if(matchPair.kind==='chart'){
        pairChoice=peer;byId('pair-choice').value=peer;
        chartQuestion={workspaceReply:phrase('Opening the companion chart. Prices are checked when its data arrives.',
          'Eş grafik açılıyor. Değerler, veri geldiğinde doğrulanacak.')};
        renderChartAnswer();chartReadingDock.showChart({protectDraft:true});pairWorkspace?.open();return;
      }
      const q={active,peer,scope:JSON.stringify([active,loadedInterval,source,request,replayEnd,chartOffset]),instrument};
      chartQuestion={marketCompare:q};getCustomPair(instrument);renderChartAnswer();return;
    }
    const scanStatusScope=readScanSymbolCoverage(input);
    const coverageQuestion=asksAdamScanCoverage(input);
    const chatTool=readAdamScanOrWorkspace(input);
    if(scanStatusScope||coverageQuestion||chatTool==='scan'){
      chartQuestion={scanInChat:coverageQuestion?'coverage':'scenarios',scanStatusScope};renderChartAnswer();return;
    }
    if(chatTool==='workspace'){
      chartQuestion={workspaceReply:phrase('Workspace options are here.','Çalışma alanı ayarları burada.')};
      renderChartAnswer();chartReadingDock.showWorkspacePanel(missionShell.workspace);return;
    }
    if(chatTool==='analysis'){
      chartQuestion={name:currentSymbol()[0],interval:String(loadedInterval),intent:'levels',plot:false};
      renderChartAnswer();return;
    }
    const editIntent=chartReadingDock.workspace?.request?.(input);
    const preferOverlay=readAdamOverlayRemoval(input);
    const bulkUndo=editIntent?.kind==='undo'&&(editIntent.explicit||layerMostRecent&&indicatorEditState().undo||!guided.get());
    if(editIntent&&(!preferOverlay||bulkUndo)&&!(editIntent.kind==='toggle'&&readAdamLayerCommand(input))){
      const target=resolveChartQuestion(input.replace(/\b(?:SL\s*\/\s*TP|BOS\s*\/\s*CHoCH)\b/gi,' '),instruments);
      const period=adamExplicitInterval(input);
      if((target.instrument&&target.instrument.name!==currentSymbol()[0])||target.unknown||
         (!target.instrument&&target.choices.length)||period&&String(period)!==String(loadedInterval)){
        chartQuestion={scopeNotice:true};renderChartAnswer();return;
      }
      applyAdamRequest(editIntent);return;
    }
    const action=chartReadingDock.workspace?.read(input);
    if(action){
      chartQuestion={workspaceReply:runAdamWorkspace(action)};
      renderChartAnswer();return;
    }
    const period=readAdamPeriodSwitch(input,{allowTransition:true});
    const symbolSwitch=period??readAdamMarketSwitch(input);
    if(symbolSwitch){
      if(symbolSwitch.kind==='period-ambiguous'||symbolSwitch.kind==='period-unsupported'){
        chartQuestion={workspaceReply:symbolSwitch.kind==='period-ambiguous'?
          phrase('Which one timeframe should I open?','Hangi tek zaman dilimini açayım?'):
          phrase('That timeframe is not a live chart period here. No change was made.',
            'Bu süre canlı grafik seçeneklerinde yok. Grafiği değiştirmedim.')};
        renderChartAnswer();return;
      }
      if(!['resolved','period','period-transition'].includes(symbolSwitch.kind)){
        chartQuestion=symbolSwitch.kind==='ambiguous'?{choices:symbolSwitch.choices}:{unknown:true};
        renderChartAnswer();return;
      }
      const chosen=symbolSwitch.instrument??instrumentsByName.get(currentSymbol()[0]);
      if(view!=='bars'||source==='CSV'||replayEnd!==null){
        chartQuestion={workspaceReply:phrase('Close replay or return to a live chart before switching symbols.',
          'Sembol değiştirmeden önce mum tekrarından çık veya canlı grafiğe dön.')};
        renderChartAnswer();return;
      }
      const lens=byId('lens'),previous=lens.value;
      if(symbolSwitch.kind==='period-transition'){
        if(state!=='ready'||!bars.length||pairWorkspace?.isOpen()||String(previous)!==String(loadedInterval)){
          replyAdam(phrase('I couldn’t verify the starting timeframe. The chart was unchanged.',
            'Başlangıç zaman dilimini doğrulayamadım. Grafiği değiştirmedim.'));return;
        }
        if(String(loadedInterval)!==symbolSwitch.fromInterval){
          const unit=phrase('m',' dk');
          replyAdam(phrase('The chart is at ','Grafik şu anda ')+loadedInterval+unit+
            phrase(', not the requested starting timeframe (',', yazdığın başlangıç zaman diliminde değil (')+
            symbolSwitch.fromInterval+unit+phrase('). The chart was unchanged.','). Grafiği değiştirmedim.'));return;
        }
      }
      const before=adamSymbolSwitchContext(),plan={...before,before:before.symbol,beforeInterval:before.interval,
        symbol:chosen.name,interval:symbolSwitch.interval??String(previous)};
      if(symbolSwitch.interval){
        lens.value=plan.interval;
        if(lens.value!==plan.interval){
          lens.value=previous;
          chartQuestion={workspaceReply:phrase('Could not select that timeframe. The chart was unchanged.',
            'Zaman dilimi seçilemedi. Grafiği değiştirmedim.')};renderChartAnswer();return;
        }
      }
      chartQuestion={symbolSwitch:plan,focusWhenReady:true};
      if(chosen.name===before.symbol&&before.state==='ready'&&before.interval===plan.interval)renderChartAnswer();
      else selectInstrument(chosen);
      return;
    }
    const overlayRemoval=preferOverlay;
    if(overlayRemoval==='structure'&&guided.get()?.owner?.studyOverlay==='ob'&&
       !guided.getRetained()?.owner?.studyOverlay){
      replyAdam(phrase('There is only an order block on this chart.','Bu grafikte yalnız bir OB adayı var.'));return;
    }
    if(overlayRemoval){
      const removed=overlayRemoval==='fx'?phrase('Removed the FX zones.','FX bölgelerini kaldırdım.'):
        overlayRemoval==='structure'?phrase('I removed my ICT/SMC marks from this chart.','Bu grafikteki ICT/SMC işaretlerimi kaldırdım.'):
        phrase('I removed my last drawing from this chart.','Bu grafikteki son ADAM çizimini kaldırdım.');
      const owner={workspaceReply:''};
      const scope=()=>JSON.stringify([currentSymbol()[0],loadedInterval,source,view,replayEnd]);
      const originalScope=scope();
      const result=clearAdamGuided(overlayRemoval,()=>{
        if(chartQuestion!==owner)return;
        owner.workspaceReply=scope()===originalScope?removed:phrase('The chart changed. I did not touch any other drawing.',
          'Grafik değişti. Başka hiçbir çizime dokunmadım.');
        renderChartAnswer();
      });
      owner.workspaceReply=result==='removed'?removed:
        result==='reversing'?phrase('Undoing my drawing…','Çizimimi geri alıyorum…'):
        result==='clarify'?phrase('Did you mean my last drawing, or my ICT/SMC marks? I did not remove anything.',
          'Son ADAM çizimini mi, ICT/SMC işaretlerimi mi kaldırayım? Henüz hiçbir çizimi silmedim.'):
        (overlayRemoval==='fx'?phrase('There are no FX zones to remove on this chart.','Bu grafikte kaldırılacak FX bölgesi yok.'):
          overlayRemoval==='structure'?phrase('I found no ICT/SMC overlay of mine to remove on this chart.','Bu grafikte kaldırabileceğim bir ADAM ICT/SMC çizimi yok.'):
          phrase('I found no drawing of mine to remove on this chart.','Bu grafikte kaldırabileceğim bir ADAM çizimi yok.'));
      chartQuestion=owner;
      if(result==='removed'||result==='reversing'){clearGuided.hidden=true;draw();}
      renderChartAnswer();
      if(result==='reversing')chartReadingDock.showChart({protectDraft:true});
      return;
    }
    const remove=readAdamChartObjectRemoval(input);
    if(remove){
      const drawingScope=marketDrawings.get().scope;
      const fallback=state!=='loading'&&String(byId('lens').value)===String(loadedInterval)?
        marketDrawingScope({kind:view,status:'ready',source,symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker}):'';
      const scope=replayEnd===null&&view==='bars'?(drawingScope||fallback):'';
      const result=scope?marketDrawings.removeLatest(remove.id,scope):'unavailable';
      chartQuestion={removeDrawing:{object:remove,result}};
      if(result==='removed'||result==='cancelled')draw();
      renderChartAnswer();return;
    }
    const clarification=readAdamChartClarification(input);
    if(clarification==='draw'&&chartQuestion?.study&&activeAdamStudyMark()){
      chartQuestion={...chartQuestion,studyDrawing:'requested'};
      renderChartAnswer();return;
    }
    const owned=guided.get();
    if(clarification==='draw'&&owned?.owner===chartQuestion&&owned.identity===guidedIdentity()&&owned.owner?.studyOverlay){
      askStructure(owned.owner.studyOverlay);return;
    }
    if(clarification==='obp'||clarification==='draw'){
      chartQuestion={chartClarification:{kind:clarification,afterPlan:false}};
      renderChartAnswer();return;
    }
  }
  const fvgFollowup=chartReadingDock?.isOpen()?readAdamFvgFollowup(input,{hasFocus:Boolean(currentAdamFvgReference())}):null;
  if(fvgFollowup==='listed-first-touch'){
    const listedIndex=readAdamListedFvgFirstTouch(input);
    const list=chartQuestion?.fvgInventory??chartQuestion?.fvgFollowup?.listedInventory;
    const pin=pinAdamListedFvgContact(list,listedIndex);
    chartQuestion={fvgFollowup:{kind:'first-touch',pin,listedIndex,listedInventory:pin?list:null,
      owner:chartTabOwner(),broker:chartBroker,original:input.trim()}};
    renderChartAnswer();return;
  }
  if(fvgFollowup){
    const pin=currentAdamFvgReference();
    chartQuestion={fvgFollowup:{kind:fvgFollowup,pin,original:input.trim()}};renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamHelp(input)){chartQuestion={help:true};renderChartAnswer();return;}
  const imageMarket=chartReadingDock?.isOpen()?readAdamImageMarketAction(input):null;
  if(imageMarket){
    const q={...currentAdamImageMarketTarget(),...imageMarket,original:input.trim()};
    chartQuestion={imageMarket:q};
    if(q.result.kind==='selected'){openAdamImageMarketReview(q);return;}
    renderChartAnswer();return;
  }
  const imageFocus=chartReadingDock?.isOpen()?readAdamImageQuestion(input):null;
  if(imageFocus){
    chartQuestion={imageReading:{...currentAdamImageReading(),original:input,focus:imageFocus}};renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamResearchPreflight(input)){
    chartQuestion={researchPreflight:{...currentAdamResearchPreflight(),original:input}};renderChartAnswer();return;
  }
  const smaDirection=chartReadingDock?.isOpen()?unspecifiedSmaDirection(input):null;
  if(smaDirection!==null){
    chartQuestion={smaChoice:{enabled:smaDirection,scope:adamLayerScope()}};renderChartAnswer();return;
  }
  const namedSma=chartReadingDock?.isOpen()&&chartQuestion?.smaChoice?readSmaChoice(input):null;
  if(namedSma&&chartQuestion.smaChoice.scope!==adamLayerScope()){
    chartQuestion={layerCommandResult:{kind:'changed'}};renderChartAnswer();return;
  }
  const layerRequest=chartReadingDock?.isOpen()?(namedSma?{id:namedSma,enabled:chartQuestion.smaChoice.enabled}:
    readAdamLayerCommand(input)):null;
  if(layerRequest){
    const control=activeAdamLayerControl(layerRequest.id);
    const labels=layerNames[layerRequest.id];
    chartQuestion={layerCommand:{...layerRequest,scope:control.scope,before:control.before,
      name:labels?phrase(...labels):layerRequest.id,original:input.trim()}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamLayerInventory(input)){
    chartQuestion={layerInventory:{scope:adamLayerScope(),
      result:chartLayerInventory({catalog:layerNames,enabled:[...enabled],spotlight,phrase})}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamStatEvidence(input)){
    const a=chartQuestion?.candleStats??chartQuestion?.streakStudy;
    chartQuestion={statEvidence:chartQuestion?.statEvidence??(a?.rows&&a.data?{
      kind:a.request?'counts':'streak',length:a.length,measure:a.measure,symbol:a.symbol,interval:a.interval,
      feed:a.feed,view:a.view,replay:a.replay,offset:a.offset,data:a.data,marketKind:a.kind,original:input.trim(),saveResult:a.saveResult,
    }:{})};
    renderChartAnswer();return;
  }
  const scopedStatistic=chartReadingDock?.isOpen()?readScopedAdamStatistic(input,instruments):null;
  if(scopedStatistic&&(scopedStatistic.kind==='ambiguous'||scopedStatistic.kind==='unknown'||
    scopedStatistic.kind==='named'&&scopedStatistic.symbol!==currentSymbol()[0])){
    chartQuestion={statScopeNotice:scopedStatistic};renderChartAnswer();return;
  }
  const streakRequest=scopedStatistic?.streak;
  if(streakRequest){
    const symbol=currentSymbol()[0],interval=String(loadedInterval),end=visibleCandleEnd();
    const dailyNeeded=streakRequest.unit==='days'&&Number(interval)!==1440;
    const display=chartReadinessEvidence({last:bars[end-1]?.[0],minutes:Number(interval),showSource:true});
    const feedName=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
    const stats=!dailyNeeded&&feedName&&display.lastClosed!==null?studyClosedStreak(
      bars.slice(Math.max(0,end-500),Math.max(0,end)),{cadence:Number(interval)*60,length:streakRequest.length,now:Date.now()/1000}):null;
    chartQuestion={streakStudy:{symbol,interval,feed:source,view,replay:replayEnd,offset:chartOffset,data:bars,dailyNeeded,kind:display.kind,length:streakRequest.length,measure:stats,measureKind:'streak',original:input.trim(),
      headline:[feedName,display.headline].filter(Boolean).join(' · '),rows:formatClosedStreak(stats,streakRequest,{phrase,time:timeLabel})}};
    renderChartAnswer();return;
  }
  const countRequest=scopedStatistic?.count;
  if(countRequest){
    const symbol=currentSymbol()[0],interval=String(loadedInterval),end=visibleCandleEnd();
    const last=bars[end-1]?.[0],display=chartReadinessEvidence({last,minutes:Number(interval),showSource:true});
    const sample=bars.slice(Math.max(0,end-countRequest.limit),Math.max(0,end));
    const feedName=source==='CSV'?phrase('Local CSV','Yerel CSV'):source;
    const stats=feedName&&display.lastClosed!==null?candleDirectionStats(sample,
      {limit:countRequest.limit,cadence:Number(interval)*60,now:Date.now()/1000}):null;
    chartQuestion={candleStats:{symbol,interval,feed:source,view,replay:replayEnd,offset:chartOffset,kind:display.kind,
      request:countRequest,data:bars,measure:stats,measureKind:'counts',original:input.trim(),evidence:JSON.stringify(sample.map(row=>Array.isArray(row)?row.slice(0,5):null)),
      headline:[feedName,display.headline].filter(Boolean).join(' · '),rows:formatCandleDirectionStats(stats,countRequest,{phrase,time:timeLabel})}};
    renderChartAnswer();return;
  }
  const smaPeriods=chartReadingDock?.isOpen()?readAdamSmaQuestion(input):null;
  if(smaPeriods){
    chartQuestion={smaReading:currentAdamIndicatorReading(smaPeriods,'sma')};
    renderChartAnswer();return;
  }
  const rsiAtrTypes=chartReadingDock?.isOpen()?readAdamRsiAtrQuestion(input):null;
  if(rsiAtrTypes){
    chartQuestion={rsiAtrReading:currentAdamIndicatorReading(rsiAtrTypes,'rsiAtr')};
    renderChartAnswer();return;
  }
  const smaCrossMode=chartReadingDock?.isOpen()?readSmaCrossQuestion(input):null;
  if(smaCrossMode){
    chartQuestion={smaCrossReading:currentAdamIndicatorReading(smaCrossMode,'cross')};
    renderChartAnswer();return;
  }
  const pendingAlarm=chartReadingDock?.isOpen()&&chartQuestion?.alertPreview?.result?.kind==='needs-mode'?
    chartQuestion.alertPreview:null;
  const chosenAlarmMode=pendingAlarm?readAdamAlertModeReply(input):null;
  if(chosenAlarmMode){
    const context=currentAdamAlertStatus();
    if(chosenAlarmMode==='cancel'){
      chartQuestion={alertModeStatus:'cancelled'};renderChartAnswer();return;
    }
    const finished=finishAdamAlertMode(pendingAlarm.request,chosenAlarmMode);
    if(!finished||pendingAlarm.key!==context.key||pendingAlarm.status!==JSON.stringify(context.status)){
      chartQuestion={alertModeStatus:'changed'};renderChartAnswer();return;
    }
    const currentSlot=priceAlarmPanel?.draftSlot(context.scope)??null;
    const result=evaluateAdamAlertDraft(finished,context.scope,context.status);
    chartQuestion={alertPreview:{request:finished,key:context.key,status:JSON.stringify(context.status),result,
      reference:priceAlarmPanel?.previewReference(context.scope,result)??null,
      formSlot:pendingAlarm.formSlot===currentSlot?currentSlot:null,original:input.trim()}};
    renderChartAnswer();return;
  }
  const breakExplanation=chartReadingDock?.isOpen()?readAdamBreakExplanation(input,{hasFocus:hasAdamBreakReference()}):null;
  if(breakExplanation){
    const confirmation=breakExplanation.confirmation?{kind:breakExplanation.kind}:null;
    const focused=breakExplanation.selected?(chartQuestion?.focusedBreakProof??chartQuestion?.breakExplanation?.focused):null;
    if(focused){
      chartQuestion={breakExplanation:{focused,confirmation}};renderChartAnswer();return;
    }
    const picked=chartQuestion?.breakPick??chartQuestion?.breakExplanation;
    const prior=chartQuestion?.breakInventory??picked?.snapshot;
    const current=prior?.request?currentAdamBreakInventory(prior.request):null;
    const stable=current&&prior.scope===current.scope&&JSON.stringify(prior.result)===JSON.stringify(current.result);
    const pin=stable?(breakExplanation.selected?picked?.pin:pinAdamBreakRow(prior,breakExplanation)):null;
    chartQuestion={breakExplanation:{request:pin?prior.request:null,snapshot:pin?prior:null,pin,confirmation}};
    renderChartAnswer();return;
  }
  const breakRow=chartReadingDock?.isOpen()?readAdamBreakRow(input):null;
  if(breakRow){
    const prior=chartQuestion?.breakInventory??chartQuestion?.breakPick?.snapshot;
    const current=prior?.request?currentAdamBreakInventory(prior.request):null;
    const stable=current&&prior.scope===current.scope&&JSON.stringify(prior.result)===JSON.stringify(current.result);
    chartQuestion={breakPick:{request:stable?prior.request:null,snapshot:stable?prior:null,
      pin:stable?pinAdamBreakRow(prior,breakRow):null,original:input.trim()}};
    renderChartAnswer();return;
  }
  const breakList=chartReadingDock?.isOpen()?readAdamBreakInventory(input):null;
  if(breakList||chartReadingDock?.isOpen()&&isAdamMultiBreakInventory(input)){
    chartQuestion={breakInventory:breakList?currentAdamBreakInventory(breakList):{unsupported:true}};
    renderChartAnswer();return;
  }
  const alertDraft=chartReadingDock?.isOpen()?readScopedAdamAlertDraft(input,instruments):null;
  if(alertDraft){
    const context=currentAdamAlertStatus();
    const result=evaluateAdamAlertDraft(alertDraft,context.scope,context.status);
    chartQuestion={alertPreview:{request:alertDraft,key:context.key,status:JSON.stringify(context.status),result,
      reference:priceAlarmPanel?.previewReference(context.scope,result)??null,
      formSlot:priceAlarmPanel?.draftSlot(context.scope)??null,original:input.trim()}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamAlarmDiagnosis(input)){
    chartQuestion={alarmDiagnosis:currentAdamAlertStatus()};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamScopedMemoryRead(input)){
    const scope=adamStudyScope();
    chartQuestion={scopedMemoryRead:{scope,status:readAdamScopedMemory(scope,adamContext),original:input.trim()}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamAlertStatus(input)){
    chartQuestion={alertStatus:currentAdamAlertStatus()};renderChartAnswer();return;
  }
  const candleDetail=chartReadingDock?.isOpen()?readAdamClosedCandleIntent(input):null;
  if(candleDetail){answerAdamClosedCandle('',candleDetail);return;}
  if(chartReadingDock?.isOpen()&&isAdamEntryDiagnosis(input)){
    const current=chartDecisionInput(),result=describeChartDecision(current,phrase);
    chartQuestion={entryDiagnosis:{scope:chartDiagnosisKey(),symbol:currentSymbol()[0],interval:String(loadedInterval),
      feed:source,plan:frozenTradePlan,data:result?.data,entry:result?.entry}};
    renderChartAnswer(current);return;
  }
  const watchLevel=chartReadingDock?.isOpen()?readAdamWatchLevelIntent(input):null;
  if(watchLevel){
    const q={request:watchLevel,proof:readAdamActiveWatch(watchLevel),original:input.trim()};
    chartQuestion={watchLevel:q};
    if(watchLevel.wantsChart&&q.proof?.levels.length)openAdamActiveWatch(q);
    else renderChartAnswer();
    return;
  }
  const attemptRequest=chartReadingDock?.isOpen()?readAdamChannelAttempts(input):null;
  if(chartReadingDock?.isOpen()&&(attemptRequest||isAdamChannelSummary(input))){
    const symbol=currentSymbol()[0],interval=String(loadedInterval);
    const ready=currentChannelReadiness();
    const channel=ready?readSpiderChannel({bars,interval,symbol,source,ready,now:Date.now()/1000}):null;
    chartQuestion={channelSummary:{symbol,interval,feed:source,ready,lastOpen:bars.at(-1)?.[0],
      rows:attemptRequest?adamChannelAttempts(channel,attemptRequest,{phrase,price:priceText,time:timeLabel}):
        adamChannelSummary(channel,{phrase,price:priceText,time:timeLabel})}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()){
    const index=parseFvgRowSelection(input);
    if(index||isFvgRowWording(input)){
      const prior=chartQuestion?.fvgInventory??chartQuestion?.fvgPick;
      const snapshot=prior?.snapshot;
      chartQuestion={fvgPick:{index,scope:snapshot?.scope,request:prior?.request,snapshot,
        pin:pinFvgRow(snapshot,index),original:input.trim()}};
      renderChartAnswer();return;
    }
    const request=readFvgInventory(input);
    if(request||isMultiFvgRequest(input)){
      chartQuestion={fvgInventory:request?{request,symbol:currentSymbol()[0],interval:String(loadedInterval),
        feed:source,replay:replayEnd,end:revealed().at(-1)?.[0],
        owner:chartTabOwner(),broker:chartBroker}:{invalid:true}};
      renderChartAnswer();return;
    }
  }
  if(chartReadingDock?.isOpen()&&isAdamChartDataQuestion(input)){
    const symbol=currentSymbol()[0],interval=String(loadedInterval);
    const tick=currentLiveQuote();
    const readiness=chartReadinessEvidence({last:bars[visibleCandleEnd()-1]?.[0],minutes:Number(interval),showSource:true,tick});
    chartQuestion={chartDataAnswer:{symbol,interval,feed:source,viewAt:view,replayAt:replayEnd,offset:chartOffset,
      rows:adamChartDataRows({symbol,interval,readiness,streaming:Boolean(tick),checkedAt:timeLabel(Date.now()/1000)},phrase)}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamResearchCompareSummary(input)){
    chartQuestion={pairSummary:true,pairReport:currentAdamComparisonReport()?.report??null};
    renderChartAnswer();return;
  }
  const compareRequest=chartReadingDock?.isOpen()?readResearchCompareIntent(input):null;
  if(compareRequest){
    chartQuestion={researchCompare:{request:compareRequest,original:input.trim(),plan:currentAdamResearchPair(compareRequest)}};
    renderChartAnswer();return;
  }
  if(chartReadingDock?.isOpen()&&isAdamHistorySummary(input)){
    chartQuestion={historySummary:true,historyScope:currentAdamReview()?.scope??null};
    renderChartAnswer();return;
  }
  const termExplanations=chartReadingDock?.isOpen()?adamTermExplanations(input):[];
  if(termExplanations.length){chartQuestion={termExplanations};renderChartAnswer();return;}
  const earlyGuard=chartReadingDock?.isOpen()&&guardedAdamIntent(input,{previousStudy:'skip-clarification'});
  if(earlyGuard){chartQuestion={intentGuard:earlyGuard};renderChartAnswer();return;}
  const {instrument,choices,unknown}=resolveChartQuestion(input.replace(/\bict\s*\/\s*smc\b/gi,'ICT SMC'),instruments);
  if(!instrument&&(unknown||choices.length)){
    chartQuestion={choices:choices.map(item=>item.name),unknown};
    renderChartAnswer();
    return;
  }
  const fromAdam=chartReadingDock?.isOpen();
  const profile=fromAdam?readAdamTradeStyle(input):null;
  if(profile?.kind==='choose'){chartQuestion={tradeStyleChoice:true};renderChartAnswer();return;}
  const explicitStyleInterval=profile?readAdamStyleInterval(input):null;
  if(profile&&explicitStyleInterval&&explicitStyleInterval!==profile.interval){
    chartQuestion={tradeStyleConflict:true};renderChartAnswer();return;
  }
  if(profile&&replayEnd!==null){chartQuestion={tradeStyleReplay:true};renderChartAnswer();return;}
  const intent = profile||fromAdam&&chartReadingDock.workspace?.plan?.(input)?'levels':/baski|alici|satici|pressure|buyers|sellers/.test(key) ? 'pressure' :
    /scalp.*swing|swing.*scalp|timeframes|zamandilimi|ustzaman/.test(key) ? 'timeframes' :
      (/islemoner|islemsenaryo|tradescenario|tradeidea|tradeplan|hedef|giris|target|entry|stop|takeprofit|zarardurdur/.test(key)||tokens.some(part=>part==='tp'||part==='sl')) ? 'levels' : 'summary';
  if (!key) {if(fromAdam)replyAdam(phrase('What would you like to see on the chart?','Grafikte ne görmek istersin?'));return;}
  const interval = profile?.interval??(intent==='timeframes'?byId('lens').value:adamExplicitInterval(input)??byId('lens').value);
  const name=instrument?.name || currentSymbol()[0];
  const priorStudy=state==='ready'?previousAdamChartTopic(chartQuestion,{
    symbol:currentSymbol()[0],interval:loadedInterval,source,replayEnd,
  }):null;
  const compatibleScope=name===currentSymbol()[0]&&String(interval)===String(loadedInterval);
  if(fromAdam&&runAdamReferencedStudyDrawing(input,compatibleScope))return;
  const remembered=fromAdam&&compatibleScope?adamContext.get(adamStudyScope()):null;
  const guard=fromAdam&&guardedAdamIntent(input,{previousStudy:priorStudy??remembered});
  if(guard){chartQuestion={intentGuard:guard};renderChartAnswer();return;}
  if(fromAdam&&chartReadingDock.workspace?.structure(input)){
    if(!compatibleScope){chartQuestion={scopeNotice:true};renderChartAnswer();return;}
    const normalized=chartReadingDock.workspace?.compact?normalizeAdam(input):'ict';
    askStructure(normalized.includes('smc')?(normalized.includes('ict')?'both':'smc'):'ict');return;
  }
  const study=fromAdam&&adamChartStudy(input,priorStudy??remembered,instrument);
  if(study==='ambiguous'){
    chartQuestion={studyAmbiguous:true};
    renderChartAnswer();return;
  }
  if(study){
    const requested=study==='breaks'?adamBreakFilter(input):null;
    const breakFilter=requested??(study==='breaks'&&priorStudy==='breaks'&&refersToAdamChartTopic(input)
      ?chartQuestion?.breakFilter:null);
    if(breakFilter==='choose'){chartQuestion={breakChoice:true};renderChartAnswer();return;}
    const same=name===currentSymbol()[0]&&String(interval)===String(loadedInterval);
    const wantsChart=explicitAdamChartDrawing(input);
    if(!same&&(!instrument||String(interval)!==String(byId('lens').value))){
      chartQuestion={scopeNotice:true};renderChartAnswer();return;
    }
    const retrying=same&&state==='error'&&source!=='CSV';
    chartQuestion={name,interval,study,breakFilter,pinnedReplay:replayEnd,studyDrawing:wantsChart?'requested':null,recordStudy:adamContext.enabled(),...(same&&!retrying?{pinnedSource:source}:{})};
    if(!same){chartQuestion.focusWhenReady=wantsChart;selectInstrument(instrument);return;}
    if(retrying){chartQuestion.focusWhenReady=wantsChart;loadMarket();return;}
    renderChartAnswer();return;
  }
  if(fromAdam&&isAdamSpiderDraw(input)){
    const symbol=currentSymbol()[0],currentInterval=String(loadedInterval),feed=source;
    if(name!==symbol||(state==='ready'&&String(interval)!==currentInterval)){
      chartQuestion={scopeNotice:true};renderChartAnswer();return;
    }
    const shown=view==='bars'&&state==='ready'&&revealed().length>0&&runSpiderDrawing();
    chartQuestion={spiderResult:{symbol,interval:currentInterval,feed,status:shown?'drawn':'unavailable'}};
    renderChartAnswer();
    if(shown)chartReadingDock.showChart();
    return;
  }
  if(fromAdam&&intent==='summary'&&!instrument&&
    !/yon|trend|ozet|analiz|sonmum|summary|incele|gosterge|piyasa/.test(key)&&!(chartReadingDock.workspace?.compact&&isChartSummary(input))){
    if(tokens.length>1&&chartReadingDock.local?.enabled()){suggestAdamTool(input);return;}
    chartQuestion={workspaceReply:phrase(
      'I did not recognize that request. What would you like me to do on this chart?',
      'Bu isteği anlayamadım. Bu grafikte ne yapmamı istediğini biraz açar mısın?')};
    renderChartAnswer();return;
  }
  if(fromAdam&&intent==='summary'&&chartReadingDock.workspace?.compact&&!instrument&&!isChartSummary(input)){
    replyAdam(phrase('I couldn’t match that request. Which tool or drawing did you mean?',
      'Hangi aracı veya çizimi kastettin?'),phrase('Try “order block”, “draw ICT”, or “show all indicators”.',
      'Örneğin “orderblock nerede”, “ICT çiz” veya “tüm indikatörleri göster” yazabilirsin.'));return;
  }
  const plot=intent==='levels'&&(isAdamChartPlot(key,tokens)||Boolean(profile&&isAdamStyleDraw(input))||
    Boolean(fromAdam&&chartReadingDock.workspace?.plan?.(input)&&isAdamStyleDraw(input)));
  if(profile&&!compatibleScope){
    const lens=byId('lens'),previous=lens.value;
    lens.value=interval;
    if(lens.value!==interval){
      lens.value=previous;chartQuestion={scopeNotice:true};renderChartAnswer();return;
    }
    chartQuestion={name,interval,intent,plot,focusWhenReady:plot,tradeProfile:profile};
    if(name!==currentSymbol()[0]&&instrument)selectInstrument(instrument);
    else loadMarket();
    return;
  }
  if(chartReadingDock?.isOpen()&&(plot||(intent==='levels'&&/islemoner|islemsenaryo|tradescenario|tradeidea|tradeplan/.test(key)))&&!/degistirme|gecme|donotswitch|dontswitch|donotchange|dontchange/.test(key)&&instrument&&name!==currentSymbol()[0]&&String(interval)===String(byId('lens').value)){
    // An explicitly named asset and a drawing or trade-idea request may switch the active chart.
    // The normal feed loader clears old candles and draws only valid canonical decisions.
    chartQuestion={name,interval,intent,plot,focusWhenReady:plot};
    selectInstrument(instrument);
    return;
  }
  if(fromAdam){
    const scopeNotice=name!==currentSymbol()[0]||String(interval)!==String(loadedInterval);
    if(!scopeNotice&&state==='error'&&source!=='CSV'){
      chartQuestion={name,interval:loadedInterval,intent,plot,focusWhenReady:plot,tradeProfile:profile};
      loadMarket();return;
    }
    chartQuestion=scopeNotice?{scopeNotice:true}:{name,interval:loadedInterval,intent,plot,pinnedSource:source,focusWhenReady:plot,tradeProfile:profile};
    if(plot&&!scopeNotice){
      if(chartOffset){chartOffset=0;hovered=null;keyboardCandle=null;render();return;}
      draw();
    }
    renderChartAnswer(undefined,{afterDraw:plot&&!scopeNotice});
    return;
  }
  chartQuestion = { name, interval, intent, plot };
  if (!instrument && interval === loadedInterval && source !== 'CSV' && view === 'bars') {
    if(plot)draw();
    renderChartAnswer();
    return;
  }
  byId('lens').value = interval;
  if (instrument) selectInstrument(instrument);
  else loadMarket();
  };
  if(chartReadingDock?.isOpen()&&chartReadingDock.workspace&&chartReadingDock.prepare)chartReadingDock.prepare(execute);
  else execute();
});

function marketButton(instrument, select = selectInstrument) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = instrument.name === copperReference ? phrase('Aggregate copper · COPPERUSDT','Bileşik bakır · COPPERUSDT') :
    instrument.name === 'XCU/USD' ? phrase('OTC copper · XCUUSD','OTC bakır · XCUUSD') : instrument.name;
  button.classList.add('market-symbol-button');
  button.prepend(symbolBadge(document,instrument.name,instrument.code));
  if (instrument.aliases.length) button.title = instrument.aliases[language];
  button.setAttribute('aria-pressed', String(instrument.name === currentSymbol()[0]));
  button.addEventListener('click', () => select(instrument));
  return button;
}

function renderMarketCatalog() {
  if (!byId('market-catalog').open) { clearSnapshotAgeTimer(); return; }
  const matches = instruments.filter((instrument) => instrument.filter === marketFilter);
  byId('market-catalog-count').textContent = matches.length + phrase(' symbols', ' sembol');
  byId('market-catalog-list').replaceChildren(...matches.map(instrument=>marketButton(instrument)));
  byId('market-filters').querySelectorAll('button').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.marketFilter === marketFilter)));
  renderSnapshot();
}

function snapshotMarkets(filter){
  const eligible=instruments.filter(item=>item.filter===filter).map(item=>item.name);
  const preferred=marketSnapshots[filter]??marketSnapshots.forex;
  return [...new Set([...preferred.filter(name=>eligible.includes(name)),...eligible])].slice(0,8);
}

let snapshotAgeTimer=null;
function clearSnapshotAgeTimer(){
  clearTimeout(snapshotAgeTimer);snapshotAgeTimer=null;
}
function updateSnapshotVisibility(){
  clearSnapshotAgeTimer();
  if(!document.hidden&&byId('market-catalog')?.open)renderSnapshot();
}

function setMarketFilter(filter){
  if(filter===marketFilter)return;
  clearSnapshotAgeTimer();
  marketFilter=filter;
  ++snapshotRequest;snapshotController?.abort();snapshotController=null;
  snapshotKind='';snapshot=null;snapshotPhase='idle';
}

function renderSnapshot() {
  clearSnapshotAgeTimer();
  const kind = marketFilter;
  const isCurrent = snapshotKind === kind;
  const status = byId('snapshot-status');
  const list = byId('snapshot-list');
  const focused=list.contains(document.activeElement)?document.activeElement?.dataset.snapshotSymbol:null;
  const tell=message=>{if(status.textContent!==message)status.textContent=message;};
  list.replaceChildren();
  if (!isCurrent) {
    tell(snapshotMarkets(kind).length?
      phrase('Fetch quotes for this category.','Bu kategori için kotasyonları getir.'):
      phrase('No quotes are available in this category.','Bu kategoride alınabilecek kotasyon yok.'));
    return;
  }
  if(snapshotPhase==='loading')tell(snapshot?phrase('Refreshing quotes; showing the previous snapshot.',
    'Kotasyonlar yenileniyor; önceki görüntü gösteriliyor.'):
    phrase('Loading biquote quotes…','biquote kotasyonları yükleniyor…'));
  else if(snapshotPhase==='error')tell(snapshot?phrase('Refresh failed. The quotes below are from the previous snapshot.',
    'Yenileme başarısız. Aşağıdaki kotasyonlar önceki okumadan.'):
    phrase('Quotes unavailable. Try again.','Kotasyonlara ulaşılamadı. Tekrar dene.'));
  else tell(phrase('biquote · saved bid/ask midpoints (see timestamps)','biquote · alınan alış/satış orta fiyatları (saate bak)'));
  if(!snapshot)return;
  let restoreFocus=null,nextAgeChange=Infinity;
  const now=Date.now();
  for (const name of snapshotMarkets(kind)) {
    const instrument = instrumentsByName.get(name);
    const item = snapshot[instrument.code];
    const card = marketButton(instrument);
    card.dataset.snapshotSymbol=name;
    if(focused===name)restoreFocus=card;
    const title = name + (instrument.aliases.length ? ' · ' + instrument.aliases[language] : '');
    const label = Object.assign(document.createElement('strong'), { textContent: title });
    const details = document.createElement('span');
    const quote = readSnapshotQuote(item,instrument.code,now);
    if (quote) {
      // readSnapshotQuote marks open quotes older than five minutes (strictly greater).
      if(!quote.closed&&!quote.stale)nextAgeChange=Math.min(nextAgeChange,quote.timestamp+300001);
      details.textContent = priceText(quote.mid, name);
      const change = quote.change !== null ? new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
        style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2,
      }).format(quote.change / 100) : '';
      const meta = document.createElement('small');
      const state = quote.closed ? phrase('Closed', 'Kapalı') : quote.stale ? phrase('Older quote', 'Eski kotasyon') : '';
      meta.textContent = [quoteBasis(name,'biquote',phrase),change, state, timeLabel(quote.timestamp / 1000)].filter(Boolean).join(' · ');
      card.replaceChildren(label, details, meta);
    } else {
      details.textContent = phrase('Quote unavailable', 'Kotasyon yok');
      card.replaceChildren(label, details);
    }
    list.append(card);
  }
  restoreFocus?.focus({preventScroll:true});
  if(!document.hidden&&byId('market-catalog')?.open&&Number.isFinite(nextAgeChange))
    snapshotAgeTimer=setTimeout(updateSnapshotVisibility,Math.max(1,nextAgeChange-Date.now()));
}

async function loadSnapshot() {
  if(snapshotController&&!snapshotController.signal.aborted&&snapshotKind===marketFilter&&snapshotPhase==='loading')return;
  const names=snapshotMarkets(marketFilter);
  if(!names.length){renderSnapshot();return;}
  const selected = ++snapshotRequest;
  snapshotController?.abort();
  const controller=snapshotController=new AbortController();
  if(snapshotKind!==marketFilter)snapshot=null;
  snapshotKind = marketFilter;
  const parameters = new URLSearchParams();
  names.forEach(name=>parameters.append('symbols',instrumentsByName.get(name).code));
  snapshotPhase='loading';
  renderSnapshot();
  try {
    const result = await withinRequestBudget([controller.signal],9000,active=>requestBiquoteJson('/api/latest?'+parameters,active));
    if (selected === snapshotRequest){snapshot=result;snapshotPhase='ready';}
  } catch {
    if (selected === snapshotRequest)snapshotPhase='error';
  }
  if (selected === snapshotRequest){snapshotController=null;renderSnapshot();renderFavoriteWatch();}
}

function renderFavoriteWatch(){
  const host=byId('watchlist');
  if(!host)return;
  const active=currentSymbol()[0],now=Date.now()/1000,liveContext=view==='bars'&&replayEnd===null;
  const cadence=Number(loadedInterval)*60;
  const eligible=liveContext&&state==='ready'&&['Kraken','biquote'].includes(source)&&cadence>0&&
    String(byId('lens').value)===String(loadedInterval)&&!feedWarning;
  let deadline=Infinity;
  const rows=watchlist.flatMap(symbol=>{
    const item=instrumentsByName.get(symbol);
    if(!item)return [];
    const provider=markets[item.group].symbols[item.symbol][1]?'Kraken':'biquote';
    const inScope=eligible&&symbol===active&&provider===source;
    const src=liveContext&&provider==='biquote'?snapshot?.[item.code]:null;
    const quote=src?readSnapshotQuote(src,item.code,now*1000):null;
    const last=inScope?bars.findLast(bar=>Number.isFinite(bar?.[0])&&bar[0]+cadence<=now):null;
    const at=quote?.timestamp/1000;
    const quoteState=quote?.closed?'closed':src?.marketState==='open'?'open':'unknown';
    const saved=quote&&at<=now?{symbol,provider,at,mid:quote.mid,stale:quote.stale,state:quoteState,dayPercent:quote.change}:null;
    const closed=last&&last[0]+cadence<=now?{symbol,provider,at:last[0]+cadence,close:last[4]}:null;
    // Prefer a newer verified close over an old quote. The quote's day change isn't transferred.
    const preferred=saved&&(!closed||saved.at>=closed.at)?saved:null;
    const evidence=privateWatchSummary({symbol,provider,now,snapshot:preferred,closed});
    if(evidence?.kind==='quote'&&!['closed','older'].includes(evidence.status)&&!quote?.stale&&Number.isFinite(at))deadline=Math.min(deadline,at+300.01);
    if(evidence?.kind==='closed-candle'&&evidence.status!=='older')deadline=Math.min(deadline,evidence.at+300.01);
    const sparkline=inScope?watchSparkline(bars.slice(-48).map(bar=>({time:bar[0],close:bar[4]})),{cutoff:now,step:cadence}):[];
    return [{symbol,code:item.code,alias:item.aliases[language],category:item.category?.[language],item,evidence,sparkline}];
  });
  const key=JSON.stringify([active,language,rows.map(({symbol,evidence,sparkline})=>[symbol,evidence,sparkline])]);
  if(key!==favoriteWatchKey){
    favoriteWatchKey=key;
    renderWatchListCards(host,{rows,active,phrase,locale:language?'tr-TR':'en',
      formatPrice:(value,symbol)=>priceText(value,symbol),formatTime:seconds=>new Date(seconds*1000).toLocaleString(language?'tr-TR':'en',{dateStyle:'short',timeStyle:'short'}),
      makeButton:row=>marketButton(row.item)});
  }
  if(favoriteQuoteExpiry!==null)clearTimeout(favoriteQuoteExpiry);
  favoriteQuoteExpiry=Number.isFinite(deadline)&&deadline>now?setTimeout(renderFavoriteWatch,(deadline-now)*1000+20):null;
}

function renderSymbols() {
  byId('workspace-symbol-launch') && refreshWorkspaceChrome();
  const selected = currentSymbol()[0];
  const pin = byId('pin-symbol');
  const pinned = watchlist.includes(selected);
  pin.textContent = pinned ? phrase('Remove from watchlist', 'İzleme listesinden çıkar') : phrase('Pin to watchlist', 'İzleme listesine ekle');
  pin.setAttribute('aria-pressed', String(pinned));
  renderFavoriteWatch();
  renderMarketSearch();
  renderMarketCatalog();
}

function openMarketSearchMatch(instrument) {
  const add=chartTabSearch;chartTabSearch=null;
  if(byId('workspace-symbol-search')?.open)byId('workspace-symbol-search').close();
  if(add){void add(instrument.name);return;}
  selectInstrument(instrument);
  const target=byId('chart');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest',behavior:'instant'});
}

function renderMarketSearch() {
  const input=byId('market-search');
  const results = byId('market-results');
  const focused=document.activeElement;
  const selected=results.contains(focused)?focused.dataset.marketSearchSymbol:null;
  const query=marketSearchKey(input.value);
  const browser=byId('workspace-symbol-search');
  const browsing=Boolean(browser?.open);
  const group=browsing?browser.dataset.category:'';
  const list=group?instruments.filter(item=>item.category?.[0]===group):instruments;
  const {matches,direct}=query?marketSearchMatches(input.value,list):{matches:browsing?list:[],direct:null};
  results.hidden=!(query||browsing);
  const preview=byId('workspace-symbol-preview');
  const showPreview=item=>{
    if(!preview||!browsing)return;
    const title=preview.querySelector('strong'),label=preview.querySelector('p'),detail=preview.querySelector('small');
    if(item)title.replaceChildren(symbolBadge(document,item.name,item.code),document.createTextNode(item.name));
    else title.textContent=phrase('No symbol','Sembol yok');
    if(!item){label.textContent='';detail.textContent='';return;}
    const configured=markets[item.group].symbols[item.symbol][1]?'Kraken':'Biquote';
    label.textContent=[item.code,item.category?.[language],configured].filter(Boolean).join(' · ');
    const end=item.name===currentSymbol()[0]&&state==='ready'&&view==='bars'&&replayEnd===null&&source!=='CSV'?bars.at(-1):null;
    const quote=configured==='Biquote'?readSnapshotQuote(snapshot?.[item.code],item.code):null;
    if(end){
      detail.textContent=phrase('Last closed candle: ','Son kapanış: ')+priceText(end[4],item.name)+
        ' · '+timeLabel(end[0]+Number(loadedInterval)*60);
    }else if(quote){
      detail.textContent=phrase(quote.stale?'Older quote: ':'Quoted midpoint: ',quote.stale?'Eski kotasyon: ':'Kotasyon orta fiyatı: ')+
        priceText(quote.mid,item.name)+' · '+timeLabel(quote.timestamp/1000);
    }else detail.textContent=phrase('No verified price loaded here.','Burada doğrulanmış fiyat henüz yok.');
  };
  showPreview(matches.find(x=>x.name===(selected??currentSymbol()[0]))??matches[0]);
  let replacement=null;
  results.replaceChildren(...matches.map(instrument=>{
    const option=marketButton(instrument,openMarketSearchMatch);
    option.dataset.marketSearchSymbol=instrument.name;
    if(browsing){option.addEventListener('focus',()=>showPreview(instrument));option.addEventListener('pointerenter',()=>showPreview(instrument));}
    if(instrument.name===selected)replacement=option;
    return option;
  }));
  const searchMessage=query&&!matches.length?phrase('No matching symbol', 'Eşleşen sembol yok'):
    query&&!direct?phrase('Choose a symbol below. Enter will not open an ambiguous match.', 'Aşağıdan bir sembol seç. Birden çok eşleşme varsa Enter grafik açmaz.'):'';
  if(searchMessage){
    const hint=document.createElement('p');hint.className='market-results-hint';hint.setAttribute('role','status');
    hint.textContent=searchMessage;results.prepend(hint);
  }
  if(selected&&document.activeElement===document.body){
    (replacement??input).focus({preventScroll:true});
  }
}

function renderSpiderDecision() {
  const end = Math.max(0,(replayEnd??bars.length)-chartOffset);
  const relevant = view === 'bars' && state === 'ready';
  spiderDecision=updateSpiderIndicators({
    data: relevant ? (end===bars.length?bars:bars.slice(0,end)) : [],
    retained:bars, size:end, type:view, kind:state, source,
    instrument:relevant?currentSymbol()[0]:'',interval:loadedInterval,
    replay:replayEnd!==null||chartOffset!==0,contextual:Boolean(screenshotMarket?.instrument&&screenshotMarket.interval),
  });
}

function refreshLabels() {
  refreshWorkspaceChrome();
  missionShell.localize(phrase);
  tradeDesk.refresh();
  updatePersonalWorkspace();
  macroContext?.render();
  updateWorkspaceShortcuts(phrase, lastWorkspace);
  localizeWorkshopLab();
  localizeWorkspaceNav();
  localizeBrokerControls(byId, phrase);
  renderDataImports();
  document.querySelectorAll('[data-tr]').forEach((element) => {
    element.dataset.en ??= element.textContent;
    element.textContent = language ? element.dataset.tr : element.dataset.en;
  });
  document.documentElement.lang = language ? 'tr' : 'en';
  byId('lens')?.setAttribute('aria-label',phrase('Timeframe','Mum aralığı'));
  localizePresentations(phrase);
  refreshChartQuickTools();
  chartReadingDock?.refresh();
  focusWorkspace?.refresh();
  pairWorkspace?.localize();
  // The active drawer title is derived from its localized tab.
  updateDrawerHeading();
  byId('csv-status').textContent = csvMessage?.[language] || '';
  byId('quick-image').title = phrase('You can also paste a screenshot or drop it on the chart.', 'Ekran görüntüsünü yapıştırabilir veya grafiğe sürükleyebilirsin.');
  byId('question-input').placeholder = phrase('Write a message…','Mesajını yaz…');
  byId('language').textContent = language ? 'EN' : 'TR';
  byId('language').setAttribute('aria-label', language ? 'English' : 'Türkçe');
  const accessible = {
    chart: ['OHLC candlestick chart', 'OHLC mum grafiği'],
    'chart-types': ['Chart type', 'Grafik türü'],
    capture: ['Selected chart screenshot', 'Seçilen grafik görüntüsü'],
    replay: ['Candle replay', 'Mum tekrarı'],
    'replay-position': ['Replay position', 'Tekrar konumu'],
    'scan-progress': ['Scan progress', 'Tarama ilerlemesi'],
    'history-file': ['Archive CSV', 'Arşiv CSV dosyası'],
    'image-match-chart': ['Matched candles with image closes', 'Eşleşen mumlar ve görsel kapanışları'],
    'history-chart': ['Historical match, before and after', 'Geçmiş örneğin öncesi ve sonrası'],
    'constellations': ['Markets', 'Piyasalar'],
    annotation: ['Chart annotation', 'Grafik işareti'],
    'resize-chart': ['Resize chart height', 'Grafik yüksekliğini değiştir'],
    'height-down': ['Decrease chart height', 'Grafiği kısalt'],
    'height-up': ['Increase chart height', 'Grafiği uzat'],
    image: ['Chart image', 'Grafik görüntüsü'],
    'market-search': ['Find a symbol', 'Sembol ara'],
    'drawer-nav': ['Chart tools', 'Grafik araçları'],
    events: ['Activity log', 'İşlem günlüğü'],
  };
  Object.entries(accessible).forEach(([id, labels]) => byId(id).setAttribute(id === 'capture' ? 'alt' : 'aria-label', labels[language]));
  document.querySelectorAll('.cluster').forEach((button, index) => {
    button.textContent = language ? markets[index].tr : markets[index].name;
    button.setAttribute('aria-pressed', String(groupIndex === index));
  });
  document.querySelectorAll('#layers button').forEach((button) => {
    button.textContent = layerNames[button.dataset.layer][language];
  });
  indicatorToolbar?.refresh();drawingTools?.refresh();plotDetails?.refresh();
  renderEvents();
  fillSymbols();
  const comparisonSelect = byId('pair-choice');
  comparisonSelect.replaceChildren(new Option(phrase('Automatic comparison', 'Otomatik karşılaştırma'), ''),
    ...markets.map((market, index) => {
      const group = document.createElement('optgroup');
      group.label = language ? market.tr : market.name;
      group.append(...instruments.filter((instrument) => instrument.group === index).map((instrument) =>
        new Option(instrument.name, instrument.name)));
      return group;
    }));
  comparisonSelect.value = pairChoice;
  const imageSymbol = byId('image-match-symbol');
  const savedImageSymbol = imageSymbol.value;
  imageSymbol.replaceChildren(new Option(phrase('Automatic', 'Otomatik'), ''),
    ...instruments.map(({ name }) => new Option(name, name)));
  imageSymbol.value = savedImageSymbol;
  renderJournal();
  renderSymbols();
  renderChartDisplay();
  renderSceneMotion();
  render();
}

markets.forEach((market, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cluster';
  button.style.left = market.position[0] + '%';
  button.style.top = market.position[1] + '%';
  button.addEventListener('click', () => {
    groupIndex = index;
    symbolIndex = 0;
    if (index === 1 || index === 2 || market.filter) {
      setMarketFilter(market.filter || (index === 2 ? 'metals' : 'major'));
      byId('market-catalog').open = true;
    }
    loadMarket();
    refreshLabels();
    byId('terminal').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  });
  byId('constellations').append(button);
});

Object.keys(layerNames).forEach((layer) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.layer = layer;
  button.setAttribute('aria-pressed', String(enabled.has(layer)));
  button.addEventListener('click', () => {
    const before=layerSnapshot();
    spotlight = '';
    activePreset = '';
    if (enabled.has(layer)) enabled.delete(layer);
    else enabled.add(layer);
    button.setAttribute('aria-pressed', String(enabled.has(layer)));
    resetTrace();
    renderLab(view === 'bars' ? analysis : null);
    draw();
    trackIndicatorEdit(before);
  });
  byId('layers').append(button);
});
byId('chart-presets').addEventListener('click', (event) => {
  const preset = event.target.closest('button')?.dataset.preset;
  if (!preset || !chartPresets[preset]) return;
  const before=layerSnapshot();
  activePreset = preset;
  spotlight = '';
  enabled.clear();
  chartPresets[preset].forEach((layer) => enabled.add(layer));
  resetTrace();
  renderLab(view === 'bars' ? analysis : null);
  draw();
  trackIndicatorEdit(before);
});
let periodPicker=null,typePicker=null;
const localizePresentations=mountChartPresentations(byId('chart-types'),type=>{
  if(type===chartType)return;
  chartType=type;typePicker?.refresh();chartTabs?.refresh();draw();
});

function showBrokerChart(data, label, interval, initialReplay=null) {
  ++chartUpload;
  // Switching price sources invalidates the chart-only plan and candle cursor.
  // Persistent Watch and Journal records are deliberately left alone.
  activeTrackId = '';
  frozenTradePlan=null;frozenReport=null;chartLevelOrigin=null;
  autoPin=false;frozenAutoMode='';dismissedConfirmation='';
  keyboardCandle=null;
  marketFetchedAt=null;
  renewMarketRequest();
  stopReplay();stopHistorySearch();
  showUploadStatus(null);
  resetTrace();
  view = 'bars';
  releaseScreenshot();
  state = 'ready';
  source = 'CSV';
  chartBroker = label;
  rememberWorkspace(currentSymbol()[0], interval, label);
  loadedInterval = String(interval);
  feedWarning = false;
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  comparisonBars = [];
  comparisonState = 'error';
  hovered = null;
  bars = data.slice(-720);
  replayEnd = Number.isInteger(initialReplay)&&initialReplay>=12&&initialReplay<=bars.length?initialReplay:null;
  if(replayEnd!==null)byId('replay').open=true;
  chartOffset = 0;
  closeChartDrawer();
  render();
  trace();
}

byId('csv').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const selected = ++chartUpload;
  pendingImports.chart = null;
  renderDataImports();
  const interval = Number(byId('lens').value);
  const inputs = brokerFields('chart');
  csvMessage = null;
  byId('csv-status').textContent = '';
  try {
    if (file.size > 3000000) throw new Error('size');
    const incoming = await parseCsvFile(file, interval, inputs, false);
    if (selected !== chartUpload) return;
    pendingImports.chart = {
      symbol: currentSymbol()[0], version: selected, interval, inputs, label: inputs[0],
      zone: inputs[1] || 'UTC', before: source === 'CSV' ? bars : [], plan: planArchiveImport([], [incoming], interval),
    };
    renderDataImports();
  } catch (error) {
    if (selected !== chartUpload) return;
    const issues = {
      interval: ['CSV interval differs from the chart. Choose the matching timeframe first.', 'CSV zaman dilimi grafikle uyuşmuyor. Önce uygun zaman dilimini seç.'],
      size: ['Choose a CSV under 3 MB.', '3 MB altında bir CSV seç.'],
    };
    csvMessage = brokerImportIssue(error) ?? issues[error.message] ?? ['Check CSV dates, duplicate rows and OHLC values.', 'CSV tarihlerini, yinelenen satırları ve OHLC değerlerini kontrol et.'];
    byId('csv-status').textContent = csvMessage[language];
  }
});

function useImageResult(result) {
  appliedImagePalette = byId('image-palette').value;
  clearImageMatch();
  imageMarks = result.marks;
  imageEvidence = result.points;
  imageCandles = result.candles;
  imageGaps = scanGaps(imageEvidence, imageCandles);
  imageStructure = measureImageStructure(result.candles);
  observedImageLines = findObservedChartLines(result.candles, imageStructure);
  imageScenarios = imageStructure ? screenshotScenarios(result.points, result.marks) : null;
  imageSide = byId('image-palette').value !== 'mono' && imageScenarios && imageScenarios.bias === imageStructure.bias ? imageStructure.bias : 'wait';
}

function imagePoint(event) {
  return imagePosition(event.offsetX, event.offsetY, imageBounds(chart.clientWidth, chart.clientHeight));
}

function corners(first, second) {
  return [Math.min(first[0], second[0]), Math.min(first[1], second[1]), Math.abs(first[0] - second[0]), Math.abs(first[1] - second[1])];
}

function stopSelecting() {
  focusCorner = null;
  focusCursor = null;
  byId('focus').setAttribute('aria-pressed', 'false');
}

async function scanSelection({ region = focusArea, palette = byId('image-palette').value } = {}) {
  const control = byId('image-palette');
  if (appliedImagePalette !== null) control.value = appliedImagePalette;
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading') return;
  stopSelecting();
  resetTrace();
  const selected = imageUrl;
  const job = startCandleScan();
  const current = () => candleRequest === job && view === 'image' && selected === imageUrl;
  scanPending = true;
  scanError = false;
  scanRecovery = null;
  showPhase('hunt', 0);
  render();
  try {
    const result = await scanScreenshot(capture, region || undefined, palette, job.signal);
    if (!current()) return;
    if (keepPreviousReading(imageCandles, imageStructure, result.candles)) {
      scanRecovery = 'weak';
    } else {
      // Publish the crop, palette and evidence together. Old axes remain valid
      // because they are calibrated in original-image coordinates.
      focusArea = region;
      control.value = palette;
      useImageResult(result);
      if (!axisState) readScreenshotAxis();
    }
  } catch {
    if (!current()) return;
    if (imageCandles.some(Boolean)) scanRecovery = 'error';
    else scanError = true;
  } finally {
    if (current()) {
      candleRequest = null;
      scanPending = false;
      showPhase(imageMarks.length ? 'ready' : 'unclear', 1);
      render();
      trace();
    }
  }
}

function startCandleScan() {
  candleRequest?.abort();
  return candleRequest = new AbortController();
}

function releaseScreenshot({ accepting = false } = {}) {
  if (!accepting) {
    ++screenshotUpload;
    screenshotRequest?.abort();
    screenshotRequest = null;
    uploadMessage = null;
    byId('image-upload-status').textContent = '';
  }
  imageMatchRequest?.abort();
  imageMatchRequest=null;
  observedImageLines = [];
  candleRequest?.abort();
  candleRequest = null;
  scanPending = false;
  scanError = false;
  scanRecovery = null;
  appliedImagePalette = null;
  uploadState = '';
  keyboardImagePoint = null;
  inspectingImage = true;
  imageDisplayMode = 'detected';
  screenshotViewport = { ...defaultScanViewport };
  if (viewportDrag) chart.classList.remove('dragging');
  viewportDrag = null;
  suppressImageClickUntil = 0;
  evidenceVisible = true;
  byId('evidence').setAttribute('aria-pressed', 'true');
  imageAxisRequest?.abort();
  imageAxisRequest = null;
  if (!imageUrl) return;
  capture.removeAttribute('src');
  URL.revokeObjectURL(imageUrl);
  imageUrl = '';
  imageMatch = null;
}

function returnToMarket() {
  uploadMessage = null;
  uploadState = '';
  resetTrace();
  view = 'bars';
  releaseScreenshot();
  if (state === 'loading') loadMarket();
  else render();
  // The image-only return button is hidden after this render.
  const target=state==='error'||state==='archive-only'?byId('refresh'):chart;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest',behavior:'instant'});
}

function showUploadStatus(message) {
  uploadMessage = message;
  byId('image-upload-status').textContent = message?.[language] || '';
  renderScreenshotReview();
}

async function loadScreenshot(file,{onStatus,onReady}={}) {
  const status=message=>{showUploadStatus(message);onStatus?.(message?.[language]??'');};
  const selected = ++screenshotUpload;
  const issues = {
    empty: ['The image file is empty.', 'Görsel dosyası boş.'],
    size: ['Choose a screenshot under 12 MB.', '12 MB altında bir ekran görüntüsü seç.'],
    type: ['Choose a PNG, JPEG or WebP screenshot.', 'PNG, JPEG veya WebP ekran görüntüsü seç.'],
    small: ['The image is too small to read a chart. Choose the original screenshot.', 'Görsel bir grafik okumak için fazla küçük. Orijinal ekran görüntüsünü seç.'],
    dimensions: ['The image is very large. Crop the screenshot to the chart.', 'Görsel çok büyük. Ekran görüntüsünü grafik alanına kırp.'],
    decode: ['The image could not be opened. Export a new PNG, JPEG or WebP file.', 'Görsel açılamadı. Yeni bir PNG, JPEG veya WebP dosyası kaydet.'],
    'decode-timeout': ['The image took too long to open. Try a smaller PNG or JPEG.', 'Görsel zamanında açılamadı. Daha küçük bir PNG veya JPEG ile tekrar dene.'],
    'decode-heif': ['This browser could not open HEIC/HEIF. Save the chart as PNG or JPEG and try again.', 'Bu tarayıcı HEIC/HEIF görselini açamadı. Grafiği PNG veya JPEG olarak kaydedip tekrar dene.'],
    scan: ['This screenshot could not be scanned. Try a smaller crop.', 'Bu ekran görüntüsü taranamadı. Daha küçük bir alanla dene.'],
  };
  // A replacement owns its own job. The currently visible image can finish
  // reading its scale even if the new file is broken or is replaced again.
  screenshotRequest?.abort();
  const job = new AbortController();
  screenshotRequest = job;
  const current = () => selected === screenshotUpload && screenshotRequest === job && !job.signal.aborted;
  uploadState = 'reading';
  status(['Spider is opening the image…', 'Örümcek görseli açıyor…']);
  let url;
  let failure = checkScreenshotFile(file);
  try {
    if (failure) throw new Error(failure);
    failure = screenshotDecodeFailure(file);
    url = URL.createObjectURL(file);
    const preview = new Image();
    preview.src = url;
    await withinRequestBudget([job.signal],10000,()=>preview.decode()).catch(error=>{
      if(error?.name==='TimeoutError')failure='decode-timeout';
      throw error;
    });
    if (!current()) return;
    failure = checkScreenshotDimensions(preview.naturalWidth, preview.naturalHeight);
    if (failure) throw new Error(failure);
    failure = 'scan';
    status(['Spider is reading candle traces…', 'Örümcek mum izlerini okuyor…']);
    const {result,palette} = await readChartAutomatically(preview,{signal:job.signal});
    if (!current()) return;
    // An accepted image replaces the chart; an unsuccessful attempt never does.
    ++chartUpload;
    byId('image-palette').value = palette;
    byId('image-axis-side').value = 'auto';
    renewMarketRequest();
    stopReplay();stopHistorySearch();
    resetTrace();
    releaseScreenshot({ accepting: true });
    imageUrl = url;
    url = undefined;
    // Use the already decoded element. A second asynchronous decode after
    // releasing the old image could strand the UI with an empty new image.
    preview.id = capture.id;
    preview.className = capture.className;
    preview.alt = capture.alt;
    capture.replaceWith(preview);
    capture = preview;
    view = 'image';
    resetCalibration();
    automaticAxis = null;
    axisReason = null;
    axisState = '';
    screenshotMarket = null;
    byId('image-match-symbol').value = '';
    byId('image-match-interval').value = '';
    byId('broker-image-name').value = '';
    byId('image-match-scope').open = false;
    focusArea = null;
    stopSelecting();
    useImageResult(result);
    manualLines = [];
    log('Screenshot inspected on this device', 'Ekran görüntüsü bu cihazda incelendi');
    stage.classList.remove('incoming');
    uploadState = '';
    status(null);
    const animate = motionAllowed() && imageDisplayMode === 'estimated';
    progress = animate ? 0 : 1;
    evidenceFraction = animate ? 0 : 1;
    showPhase(animate ? 'intake' : imageMarks.length ? 'ready' : 'unclear', animate ? 0 : 1);
    closeChartDrawer();
    render();
    readScreenshotAxis();
    onReady?.();
    (byId('scan-review-title') ?? stage).scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    if (animate) {
      stage.classList.add('incoming');
      setTimeout(() => {
        if (selected !== screenshotUpload) return;
        stage.classList.remove('incoming');
        if (!motionAllowed() || scanPending) return;
        trace();
      }, 1000);
    } else trace();
  } catch {
    if (current()) {
      // Keep the old image, buttons and overlays usable after a failed replacement.
      uploadState = view === 'image' ? '' : 'error';
      status(issues[failure] ?? issues.decode);
      if (view === 'image') draw();
    }
  } finally {
    if (screenshotRequest === job) screenshotRequest = null;
    if (url) URL.revokeObjectURL(url);
  }
}

function lookupUploadedChart(file){
  // All main-chart uploads use the same read-only symbol/timeframe lookup.
  // Do not replace the candle chart with the uploaded pixels, even outside ADAM.
  if(!file||!chartReadingDock)return;
  chartReadingDock.open({focus:false});
  return adamImageRoute.load(file);
}
byId('quick-image').addEventListener('click', () => byId('image').click());
byId('image').accept = screenshotAccept;
byId('image').addEventListener('change', (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (file) void lookupUploadedChart(file);
});
stage.addEventListener('dragover', (event) => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  stage.classList.add('upload-hover');
});
stage.addEventListener('dragleave', (event) => {
  if (!stage.contains(event.relatedTarget)) stage.classList.remove('upload-hover');
});
stage.addEventListener('drop', (event) => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  stage.classList.remove('upload-hover');
  const file = event.dataTransfer.files[0];
  if (file) void lookupUploadedChart(file);
});
document.addEventListener('paste', (event) => {
  if (event.target.closest?.('input, textarea, [contenteditable]')) return;
  const file = [...(event.clipboardData?.files || [])].find((item) => item.type.startsWith('image/'));
  if (!file) return;
  event.preventDefault();
  void lookupUploadedChart(file);
});

function restingQuote() {
  if (!bars.length) return '';
  if (chartOffset) return phrase('Analysis still uses the replay cursor or latest candle.', 'Analiz, tekrar konumundaki veya son mumdaki veriyi kullanıyor.');
  return phrase('Close', 'Kapanış') + ' ' + priceText(revealed().at(-1)[4]);
}

function visibleCandleEnd() { return bars.length ? (replayEnd??bars.length)-chartOffset : 0; }

function chartReadinessEvidence({last,minutes,showSource,tick=currentLiveQuote()}) {
  const status=source==='biquote'&&liveViewActive()&&!tick?visibleBiquoteMarketStatus(liveState):null;
  return describeMarketReadiness({source,showSource,marketState:status?.kind,
    archived:source==='CSV',sessionCheckedAt:status?.checkedAt/1000,interval:minutes,lastOpen:last,fetchedAt:marketFetchedAt,now:Date.now()/1000,
    state,view,replay:replayEnd!==null,panned:chartOffset!==0,online:navigator.onLine,refreshFailed:feedWarning,paused:!autoFollow},
    phrase,{timeLabel});
}

function renderQuoteReadiness(end=visibleCandleEnd(),minutes=Number(loadedInterval),last=bars[end-1]?.[0]) {
  const strip=byId('chart-context');
  strip.hidden=view!=='bars';
  const tick=currentLiveQuote();
  const lastTick=source==='biquote'&&liveViewScope()&&!document.hidden&&liveState.key===liveScopeKey()&&!tick?
    visibleLiveQuoteAge(liveState):null;
  const ageMinutes=lastTick?Math.floor(lastTick.ageMs/60000):0;
  const ageHours=Math.floor(ageMinutes/60);
  const ago=ageHours ? phrase(ageHours+' h '+ageMinutes%60+' min ago',ageHours+' sa. '+ageMinutes%60+' dk. önce') :
    ageMinutes ? phrase(ageMinutes+' min ago',ageMinutes+' dk. önce') : phrase('<1 min ago','<1 dk. önce');
  const previousTick=lastTick?phrase('Last stream quote: ','Akıştaki son kotasyon: ')+timeLabel(lastTick.timestamp/1000)+' ('+ago+')':'';
  const display=chartReadinessEvidence({last,minutes,showSource:!Number.isFinite(last),tick});
  const headline=byId('chart-feed');
  const bar=bars[end-1];
  const visibleClose = display.lastClosed !== null && Number.isFinite(bar?.[4]) ? priceText(bar[4]) : '';
  const open=['closed','closed-empty'].includes(display.kind)?null:currentOpenCandle();
  updateChartPriceOrigin??=mountChartPriceOrigin(strip);
  updateChartPriceOrigin(chartPriceOrigin({
    source,hasClosed:display.lastClosed!==null,marketCode:symbolCode(currentSymbol()),broker:chartBroker,midpoint:Boolean(tick),
  },phrase),phrase);
  const mode=tick || open&&liveState.mode==='stream' ? 'stream' : open ? 'sample' : 'closed';
  const priceLine=tick ? phrase('Live price: ','Canlı fiyat: ')+priceText(tick.price) :
    open ? phrase('Open candle: ','Açık mum: ')+priceText(open[4]) : '';
  const closeLabel = visibleClose ? phrase('Close: ', 'Kapanış: ') + visibleClose : '';
  const summary=priceLine||[display.headline,closeLabel].filter(Boolean).join(' · ');
  const closedStatus=priceLine&&['stale','offline','refreshing','paused'].includes(display.kind)?display.headline:'';
  if(headline.textContent!==summary)headline.textContent=summary;
  strip.dataset.liveMode=mode;
  const basis=display.lastClosed === null ? '' : quoteBasis(currentSymbol()[0],source,phrase);
  const liveNote=priceLine ? (mode==='stream'?phrase('Price stream: ','Fiyat akışı: '):phrase('Last checked: ','Son kontrol: '))+
    timeLabel(tick ? tick.timestamp/1000 : liveState.receivedAt) :
    display.kind==='closed'||display.kind==='closed-empty'||!autoFollow||!canFollow()||document.hidden ? '' :
      (navigator.onLine===false ? phrase('Live update offline','Canlı güncelleme çevrimdışı') :
      liveState.kind==='waiting' ? phrase('No current open candle','Bu aralıkta açık mum yok') :
      liveState.kind==='unavailable'||liveState.kind==='ready' ? phrase('Live update pending · showing closed candles','Canlı veri bekleniyor · kapanmış mumlar gösteriliyor') :
      phrase('Checking open candle…','Açık mum kontrol ediliyor…'));
  const shown=bars.slice(Math.max(0,end-chartWindow())+(chartOffset||replayEnd!==null?0:chartRightSlots),Math.max(0,end));
  if(open)shown.push(open);
  const gaps=chartDiscontinuities(shown,minutes).length;
  const timeNote=gaps?phrase(gaps+' time gap(s); dotted markers',gaps+' zaman boşluğu · noktalı işaret'):''; 
  const details=byId('feed-warning'), text=[priceLine?closeLabel:'',closedStatus,display.detail,feedWarning&&navigator.onLine!==false&&replayEnd===null&&source!=='CSV'?scanIssueMessage(feedIssue,phrase):'',basis,liveNote,previousTick,timeNote].filter(Boolean).join(' · ');
  if(details.textContent!==text)details.textContent=text;
  strip.classList.toggle('older-feed',Boolean(display.stale)||(feedWarning&&!['closed','closed-empty'].includes(display.kind)));
  chartDiagnosisMarket=display;
  renderChartDecisionSummary();
  updateChartStructureContext(display.kind);
  return strip.hidden;
}

function updateNavigation(retryLocalContext = false) {
  syncLiveMarketView();
  const older=byId('chart-older'),newer=byId('chart-newer'),edge=byId('chart-edge');
  const focused=document.activeElement;
  older.disabled=chartOffset>=maximumOffset();
  newer.disabled=edge.disabled=chartOffset===0;
  // Mobile hides the disabled forward controls; keyboard focus must not fall to body.
  if ((focused===older||focused===newer||focused===edge)&&focused.disabled) {
    const next=focused===older?newer:older;
    if (!next.disabled&&next.getClientRects().length) next.focus({preventScroll:true});
    else if (chart.getClientRects().length) chart.focus({preventScroll:true});
  }
  const end=visibleCandleEnd(),minutes=Number(loadedInterval),last=bars[end-1]?.[0];
  const hidden=renderQuoteReadiness(end,minutes,last);
  byId('chart-period').hidden=hidden||!end;
  if (hidden||!end) {
    updateProvenance(importUI, null, null, phrase, timeLabel, priceText);
    return;
  }
  const first=bars[Math.max(0,end-chartWindow())+(chartOffset||replayEnd!==null?0:Math.min(chartRightSlots,Math.floor(end*.35)))][0];
  const window = new Intl.DateTimeFormat(language ? 'tr-TR' : 'en-GB', {
    timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short',
  }).formatRange(first * 1000, last * 1000);
  byId('chart-period').textContent = window + ' UTC';
  const badge = ageState({ source, interval: minutes, lastOpen: last, now: Date.now() / 1000,
    replay: replayEnd !== null, panned: chartOffset !== 0, refreshFailed: feedWarning });
  badge.source = source === 'CSV' ? timeSource(chartBroker) : source;
  updateProvenance(importUI, badge, importUI.details.open ? readAlignedContext(badge.closedAt, retryLocalContext === true) : null, phrase, timeLabel, priceText);
}

function moveChart(offset,{force=false,slots=0,vertical=false}={}) {
  const next = Math.min(maximumOffset(), Math.max(0, offset));
  const padding=next||replayEnd!==null?0:Math.min(slots,Math.floor(Math.min(bars.length,chartWindow())*.35));
  const marginChanged=padding!==chartRightSlots;
  const reposition=marginChanged||vertical;
  chartRightSlots=padding;
  if (next === chartOffset&&!force) {
    if(reposition){hovered=null;keyboardCandle=null;candleKeyboardStatus.textContent='';if(marginChanged)updateNavigation();draw();}
    return;
  }
  chartOffset = next;
  keyboardCandle=null;
  candleKeyboardStatus.textContent='';
  renderSpiderDecision();
  renderMarketBrief(analysis);
  renderChartScenarioPlan(analysis);
  refreshFrozenTradePanel();
  hovered = null;
  resetTrace();
  byId('quote').textContent = restingQuote();
  updateNavigation();
  updateBrokerPriceCompare(source==='CSV'&&view==='bars'&&state==='ready'&&replayEnd===null&&!chartOffset&&bars.length?
    {symbol:currentSymbol()[0],interval:loadedInterval,broker:chartBroker,series:bars}:null);
  renderFeedControl();
  renderPairView();
  if(byId('validation').open)renderBenchmark(revealed());
  if(byId('history')?.open)renderHistory();
  if(replayEnd!==null&&byId('journal')?.open)renderJournal();
  draw();
}

chart.addEventListener('pointerdown', (event) => {
  if (view === 'image' && screenshotViewport.zoom > 1 && event.isPrimary && event.button === 0 &&
      byId('focus').getAttribute('aria-pressed') !== 'true' && byId('calibrate').getAttribute('aria-pressed') !== 'true') {
    viewportDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch', moved: false };
    return;
  }
  if (view !== 'bars' || !bars.length || !event.isPrimary || event.button !== 0 || marketDrawings.get().mode) return;
  const rect=chart.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
  if(!chartFrame||x<chartFrame.left||x>=(chartFrame.plotRight??chartFrame.right)||y<chartFrame.top||y>=chartFrame.bottom)return;
  chartDrag={x:event.clientX,y:event.clientY,offset:chartOffset,id:event.pointerId,frame:chartFrame,
    touch:event.pointerType==='touch',free:event.pointerType!=='touch'||getComputedStyle(chart).touchAction==='none',moved:false};
});

function endChartDrag(event) {
  if (viewportDrag?.id === event.pointerId) {
    if (viewportDrag.moved) suppressImageClickUntil = performance.now() + 300;
    viewportDrag = null;
    chart.classList.remove('dragging');
  }
  if (chartDrag?.id !== event.pointerId) return;
  chartDrag = null;
  chart.classList.remove('dragging');
}
chart.addEventListener('pointerup',event=>{
  const gesture=chartDrag?.id===event.pointerId?chartDrag:null;
  endChartDrag(event);
  if(gesture&&!gesture.moved&&view==='bars'&&bars.length&&chartFrame&&
      Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<8){
    const rect=chart.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top;
    const index=candleIndexAt(chartFrame,x);
    const time=index>=0&&y>=chartFrame.top&&y<=chartFrame.bottom?chartFrame.times[index]:undefined;
    // A tap outside the plot dismisses the old touch readout; scrolling and panning do not count as taps.
    if(gesture.touch&&(time!==undefined||hovered)){hovered=time!==undefined?{time}:null;scheduleChartHover();}
    if(time!==undefined)chartOrbit?.open(event.clientX,event.clientY,event.pointerId);
  }
});
chart.addEventListener('pointercancel', endChartDrag);
chart.addEventListener('lostpointercapture', endChartDrag);
function getGestureFrame(){
  return view==='bars'&&bars.length&&!marketDrawings.get().mode?chartFrame:null;
}
function zoomVisibleCandles(target,anchor,x){
  const frame=getGestureFrame(),total=replayEnd??bars.length;
  if(!frame||!Number.isFinite(target))return;
  const next=Math.max(Math.min(10,total),Math.min(total,Math.round(target)));
  if(next===chartWindow()&&x===undefined)return;
  const previous=chartWindow();
  manualChartWindow=next;
  const focus=anchor&&Number.isFinite(x)?{...anchor,fraction:(x-frame.left)/(frame.right-frame.left)}:anchor;
  const offset=anchoredChartOffset(focus,total,next,{mayShowOpen:Boolean(currentOpenCandle())})??chartOffset;
  if(next!==previous||offset!==chartOffset)moveChart(offset,{force:true});
}
function setChartPriceRange(range){
  if(!range)return;
  const prior=manualPriceRange??chartFrame;
  const base=prior.max-prior.min;
  const next=range.max-range.min;
  const center=(range.max+range.min)/2;
  if(next<Math.max(Math.abs(center)*1e-8,1e-10)||next>Math.max(base*5,Math.abs(center)*20))return;
  manualPriceRange=range;hovered=null;draw();
}
mountChartGestures(chart,{
  getFrame:getGestureFrame,getWindow:chartWindow,
  getAnchor:(x,y)=>candleZoomAnchor(getGestureFrame(),x,y),
  onTime:zoomVisibleCandles,onPrice:setChartPriceRange,
  onClaim(){chartDrag=null;hovered=null;chart.classList.remove('dragging');},
  onReset(zone){
    if(zone==='price'){manualPriceRange=null;draw();}
    else{manualChartWindow=null;changeZoom();}
  },
});
touchPriceAxis=mountTouchPriceAxis(chart,{
  getFrame:getGestureFrame,onPrice:setChartPriceRange,
  onReset(){manualPriceRange=null;draw();},
  onClaim(){chartDrag=null;hovered=null;chart.classList.remove('dragging');},
});
touchPriceAxis.sync();
chart.addEventListener('wheel', (event) => {
  if (view === 'image' && event.ctrlKey && event.deltaY) {
    event.preventDefault();
    changeScreenshotViewport(event.deltaY < 0 ? 'in' : 'out');
    return;
  }
  const frame=getGestureFrame();
  if(!frame||!event.deltaY||event.altKey||event.metaKey)return;
  const rect=chart.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
  const zone=chartGestureZone(frame,x,y);
  if(!zone)return;
  event.preventDefault();
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?180:1);
  const factor=Math.exp(Math.max(-.45,Math.min(.45,delta*.0018)));
  if(zone==='price'){setChartPriceRange(scaleChartPrices(frame,y,factor));return;}
  const target=chartWindow()*factor;
  const step=Math.max(1,Math.round(Math.abs(target-chartWindow())));
  zoomVisibleCandles(chartWindow()+Math.sign(delta)*step,candleZoomAnchor(frame,x,Math.min(y,frame.bottom-1)));
}, { passive: false });

function scheduleChartHover(){
  if(pendingHoverDraw)return;
  pendingHoverDraw=requestAnimationFrame(()=>{
    pendingHoverDraw=0;
    if(view!=='bars')return;
    byId('quote').textContent=restingQuote();
    draw();
  });
}

chart.addEventListener('pointermove', (event) => {
  if (view === 'image' && viewportDrag?.id === event.pointerId) {
    const dx = event.clientX - viewportDrag.x, dy = event.clientY - viewportDrag.y;
    if (!viewportDrag.moved && (viewportDrag.touch ? Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) :
        Math.hypot(dx, dy) < 6)) return;
    if (!viewportDrag.moved) {
      viewportDrag.moved = true;
      chart.setPointerCapture(event.pointerId);
      chart.classList.add('dragging');
    }
    viewportDrag.x = event.clientX;
    viewportDrag.y = event.clientY;
    changeScreenshotViewport([dx, viewportDrag.touch ? 0 : dy]);
    return;
  }
  if (view === 'image' && focusCorner) {
    focusCursor = imagePoint(event).map((coordinate) => Math.min(1, Math.max(0, coordinate)));
    draw();
    return;
  }
  if (view !== 'bars' || !bars.length) return;
  if(!event.isPrimary)return;
  if (chartDrag?.id===event.pointerId) {
    const dx=event.clientX-chartDrag.x,dy=event.clientY-chartDrag.y;
    const intent=chartDrag.moved?'pan':chartDrag.free?
      (Math.hypot(dx,dy)>(chartDrag.touch?7:4)?'pan':'wait'):panIntent(dx,dy,true);
    if(intent==='scroll'){endChartDrag(event);return;}
    if(intent==='pan'){
      if(!chartDrag.moved){
        chartDrag.moved=true;
        try{chart.setPointerCapture(event.pointerId);}catch{}
        chart.classList.add('dragging');
      }
      const pan=chartPan(chartDrag.frame,chartDrag.offset,dx,dy);
      if(!pan||marketDrawings.get().mode)return;
      if(chartDrag.free&&Math.abs(dy)>(chartDrag.touch?5:3))chartDrag.vertical=true;
      if(chartDrag.vertical)manualPriceRange=dy===0&&!chartDrag.frame.manualScale?null:pan.range;
      moveChart(pan.offset,{slots:pan.slots,vertical:chartDrag.vertical});
      if(event.cancelable)event.preventDefault();
      return;
    }
    if(chartDrag.touch)return;
  }
  // Touch readouts are committed by pointerup, never by a move after scroll handoff.
  if(event.pointerType==="touch")return;
  hovered={x:event.offsetX,y:event.offsetY};
  scheduleChartHover();
});
chart.addEventListener('pointerleave', (event) => {
  if(event.pointerType==='touch'&&view==='bars')return;
  hovered = null;
  if (view === 'bars') byId('quote').textContent = restingQuote();
  draw();
});
function useChartImagePoint(point) {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading' || scanPending) return;
  if (point.some((coordinate) => coordinate < 0 || coordinate > 1)) return;
  if (byId('calibrate').getAttribute('aria-pressed') === 'true') {
    if (priceAnchors.length === 1 && point[1] - priceAnchors[0] < .05) {
      byId('calibration-status').textContent = phrase('Choose a lower tick farther from the first.', 'İlk işaretten daha aşağıda bir fiyat çizgisi seç.');
      return;
    }
    clearImageMatch();
    priceAnchors.push(point[1]);
    if (priceAnchors.length === 2) byId('calibrate').setAttribute('aria-pressed', 'false');
    calibrationStatus();
    draw();
    return;
  }
  if (byId('focus').getAttribute('aria-pressed') === 'true') {
    if (!focusCorner) {
      focusCorner = point;
      return;
    }
    const area = corners(focusCorner, point);
    if (area[2] < .15 || area[3] < .15) {
      byId('quote').textContent = phrase('Choose a wider or taller area', 'Daha geniş veya yüksek bir alan seç');
      return;
    }
    scanSelection({ region: area });
    return;
  }
  // The original and candle trace layers are read-only outside crop/calibration.
  if (imageDisplayMode !== 'estimated') return;
  manualLines = [...manualLines, [point[1], byId('annotation').value]].slice(-8);
  draw();
  trace();
}

chart.addEventListener('click', (event) => {
  if (view !== 'image' || !capture.naturalWidth || performance.now() < suppressImageClickUntil) return;
  keyboardImagePoint = null;
  useChartImagePoint(imagePoint(event));
});
chart.addEventListener('keydown', (event) => {
  if(view==='bars'&&!event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
    if(event.key==='Escape'&&keyboardCandle!==null){
      event.preventDefault();
      keyboardCandle=null;hovered=null;candleKeyboardStatus.textContent='';
      byId('quote').textContent=restingQuote();draw();
      return;
    }
    const current=keyboardCandle===null?-1:bars.findIndex(bar=>bar[0]===keyboardCandle);
    const bar=bars[keyboardCandleChoice(chartFrame,current,event.key)];
    if(bar){
      event.preventDefault();keyboardCandle=bar[0];hovered=null;draw();
      return;
    }
  }
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading' || scanPending) return;
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  const calibrating = byId('calibrate').getAttribute('aria-pressed') === 'true';
  if (!selecting && !calibrating) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    keyboardImagePoint = null;
    if (selecting) stopSelecting();
    if (calibrating) resetCalibration();
    render();
    return;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  const frame = [chart.clientWidth, chart.clientHeight];
  const bounds = imageBounds(...frame);
  keyboardImagePoint ??= clampImageCursor(imagePosition(frame[0] / 2, frame[1] / 2, bounds), bounds, frame);
  if (event.key === 'Enter' || event.key === ' ') {
    useChartImagePoint(keyboardImagePoint);
    return;
  }
  keyboardImagePoint = clampImageCursor(moveImageCursor(keyboardImagePoint, event.key, event.shiftKey), bounds, frame);
  if (selecting && focusCorner) focusCursor = keyboardImagePoint;
  syncImageKeyboardHelp();
  draw();
});
chart.addEventListener('blur', () => {
  if(keyboardCandle!==null){
    keyboardCandle=null;
    candleKeyboardStatus.textContent='';
    if(view==='bars'){byId('quote').textContent=restingQuote();draw();}
  }
  if (keyboardImagePoint) {
    keyboardImagePoint = null;
    syncImageKeyboardHelp();
    draw();
  }
});
function runSpiderDrawing() {
  if (view === 'image' && imageDisplayMode !== 'estimated') chooseScreenshotLayer('estimated');
  if (view === 'bars' && bars.length && !tracePoints.length) {
    showSpiderRange = true;
    draw();
  }
  if(view==='bars'&&!tracePoints.length&&!currentScenarioWeave)return false;
  trace({scenarioReplay:true});
  return true;
}
byId('image-scenario-controls').addEventListener('click', (event) => {
  const side = event.target.closest('button')?.dataset.imageSide;
  if (!imageScenarios || !side || side === imageSide) return;
  imageSide = side;
  if (imageDisplayMode !== 'estimated') chooseScreenshotLayer('estimated');
  renderImageScenarios();
  draw();
  trace();
});
byId('focus').addEventListener('click', () => {
  byId('calibrate').setAttribute('aria-pressed', 'false');
  if (byId('focus').getAttribute('aria-pressed') === 'true') stopSelecting();
  else byId('focus').setAttribute('aria-pressed', 'true');
  render();
});
byId('clear-focus').addEventListener('click', () => {
  scanSelection({ region: null });
});
byId('match-image').addEventListener('click', compareImageWithHistory);
for (const id of ['image-match-symbol', 'image-match-interval']) byId(id).addEventListener('change', clearImageMatch);
byId('image-match-symbol').addEventListener('change', renderMacroSymbol);
byId('broker-image-name').addEventListener('input', clearImageMatch);
byId('image-match-position').addEventListener('input', drawImageMatch);
byId('image-match-review').addEventListener('toggle', drawImageMatch);
new ResizeObserver(drawImageMatch).observe(byId('image-match-chart'));
for (const id of ['upper-price', 'lower-price']) byId(id).addEventListener('input', clearImageMatch);
byId('image-palette').addEventListener('change', event => scanSelection({ palette: event.target.value }));
byId('image-axis-side').addEventListener('change', readScreenshotAxis);
byId('read-axis').addEventListener('click', readScreenshotAxis);
byId('open-image-market').addEventListener('click', openSelectedImageMarket);
byId('calibrate').addEventListener('click', () => {
  stopSelecting();
  priceAnchors = [];
  byId('price-calibration').hidden = false;
  byId('calibrate').setAttribute('aria-pressed', 'true');
  calibrationStatus();
  draw();
});
byId('reset-calibration').addEventListener('click', () => {
  resetCalibration();
  renderImageScenarios();
  draw();
});
['upper-price', 'lower-price'].forEach((id) => byId(id).addEventListener('input', () => {
  calibrationStatus();
  draw();
}));
function renderReplayButton() {
  const button = byId('replay-play');
  const playing = replayTimer !== null;
  button.textContent = playing ? phrase('Pause', 'Duraklat') : phrase('Play', 'Oynat');
  button.setAttribute('aria-pressed', String(playing));
}

function stopReplay({storePaperOutcomes=true}={}) {
  if (replayTimer === null) return;
  clearInterval(replayTimer);
  replayTimer = null;
  renderReplayButton();
  renderPaperReplay(revealed(),{storeOutcomes:storePaperOutcomes});
}

function startReplay() {
  if (view !== 'bars' || bars.length < 13) return;
  const start = replayEnd!==null&&replayEnd<bars.length?replayEnd:practiceStart(bars.length);
  if (start === null) return;
  replayTimer = setInterval(() => {
    const next = replayEnd + 1;
    if (next >= bars.length) stopReplay();
    moveReplay(next, true);
  }, Number(byId('replay-speed').value));
  moveReplay(start, true);
}

function moveReplay(position, autoplay = false, returnToLatest = false) {
  if (!autoplay) stopReplay();
  if (replayEnd !== null && position >= bars.length) {
    paperCursorHigh.set(bars, bars.length);
    paperReplayComplete = bars;
  }
  replayEnd = returnToLatest || (replayEnd===null&&position>=bars.length) ? null : Math.min(bars.length,Math.max(12,position));
  chartOffset = 0;
  hovered = null;
  resetTrace();
  render();
}
byId('replay-position').addEventListener('input', (event) => moveReplay(Number(event.target.value)));
byId('step-back').addEventListener('click', () => moveReplay((replayEnd ?? bars.length) - 1));
byId('step-forward').addEventListener('click', () => moveReplay((replayEnd ?? bars.length) + 1));
byId('latest').addEventListener('click', () => moveReplay(bars.length,false,true));
byId('replay-play').addEventListener('click', () => {
  if (replayTimer === null) startReplay();
  else stopReplay();
});
byId('replay-speed').addEventListener('change', () => {
  if (replayTimer === null) return;
  stopReplay();
  startReplay();
});
byId('replay').addEventListener('toggle', (event) => {
  if (!event.target.open) stopReplay();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopReplay();
});
function changeZoom() {
  if(view==='bars'&&bars.length)moveChart(chartOffset,{force:true});
}
byId('zoom').addEventListener('change',()=>{manualChartWindow=null;changeZoom();});
byId('scenario-compare').addEventListener('toggle', renderScenarioComparison);
byId('scenario-list').addEventListener('click', (event) => {
  const mode = event.target.closest('button')?.dataset.mode;
  if (!mode) return;
  const control = byId('setup-model');
  control.value = mode;
  control.dispatchEvent(new Event('change'));
  closeChartDrawer();
  requestAnimationFrame(()=>{if(view==='bars')stage.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});});
});
byId('setup-model').addEventListener('change', () => {
  explicitChartModeScope=chartModeScope();
  dismissedConfirmation='';
  if(frozenTradePlan&&frozenTradePlan.mode!==setupMode()){
    frozenTradePlan=null;frozenReport=null;autoPin=false;
  }
  chartOffset = 0;
  hovered = null;
  activeTrackId = '';
  resetTrace();
  if (view === 'bars' && !enabled.has('levels')) {
    enabled.add('levels');
    activePreset = '';
  }
  if (view === 'bars') spotlight = '';
  render();
  if (view === 'bars') trace();
});
const paperCursorHigh = new WeakMap();
let paperReplayComplete = null;
const paperLabels = {
  waiting: ['Waiting for a revealed trigger', 'Gösterilen mumlarda tetik bekleniyor'],
  active: ['Triggered · outcome not revealed', 'Tetiklendi · sonuç henüz görünmüyor'],
  target: ['Paper target touched', 'Deneme hedefi görüldü'],
  stop: ['Paper stop touched', 'Deneme stopu görüldü'],
  cancelled: ['Invalidated before entry', 'Girişten önce geçersiz kaldı'],
  ambiguous: ['Outcome ambiguous', 'Sonuç belirsiz'],
  expired: ['No trigger in the selected window', 'Seçilen pencerede tetiklenmedi'],
  unresolved: ['Still open at the end of the window', 'Pencere sonunda hâlâ açık'],
  gap: ['Missing candles · outcome unknown', 'Eksik mum · sonuç bilinmiyor'],
};

function mountPaperReplay() {
  const parent = byId('replay');
  if (!parent) return;
  const panel = document.createElement('section');
  panel.className = 'review-assumptions paper-replay';
  panel.id = 'paper-replay';
  const title = Object.assign(document.createElement('strong'), { id: 'paper-replay-title' });
  panel.setAttribute('aria-labelledby', title.id);
  const status = Object.assign(document.createElement('p'), { id: 'paper-replay-status' });
  status.setAttribute('role', 'status');
  const form = document.createElement('div');
  form.className = 'paper-replay-actions';
  const note = Object.assign(document.createElement('input'), { id: 'paper-note', type: 'text', maxLength: 280 });
  const accept = Object.assign(document.createElement('button'), { id: 'paper-accept', type: 'button' });
  const skip = Object.assign(document.createElement('button'), { id: 'paper-skip', type: 'button' });
  accept.addEventListener('click', () => recordPaperReplay('accept'));
  skip.addEventListener('click', () => recordPaperReplay('skip'));
  form.append(note, accept, skip);
  const practice = Object.assign(document.createElement('button'), { id: 'paper-practice-start', type: 'button' });
  practice.className = 'paper-practice-start';
  practice.addEventListener('click', () => {
    const start = view === 'bars' && replayEnd === null ? practiceStart(bars.length) : null;
    if (start === null) return;
    moveReplay(start);
    byId('step-forward').focus({ preventScroll: true });
  });
  const checklist = Object.assign(document.createElement('details'), { id: 'paper-checklist', className:'focus-disclosure' });
  const checklistTitle = Object.assign(document.createElement('summary'), { id: 'paper-checklist-title' });
  const prompts = document.createElement('ul');
  for (const [key] of practiceChecks) {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const check = Object.assign(document.createElement('input'), { type:'checkbox' });
    const copy = Object.assign(document.createElement('span'), { id:'paper-check-' + key });
    label.append(check,copy);
    row.append(label);
    prompts.append(row);
  }
  checklist.append(checklistTitle,prompts);
  panel.append(title, status, form, checklist);
  parent.append(practice,panel);
}

function paperReplayContext(data) {
  return { bar: data.at(-1), plan: analysis, symbol: currentSymbol()[0], source, interval: loadedInterval || byId('lens').value,
    broker: source === 'CSV' ? chartBroker : '', mode: setupMode(), ruleVersion: scenarioRuleVersion, horizon: historicalSettings().horizon };
}

function renderPaperReplay(data,{storeOutcomes=true}={}) {
  const panel = byId('paper-replay');
  if (!panel) return;
  const practice = byId('paper-practice-start');
  practice.textContent = phrase('Start practice · hide up to 24 candles', 'Denemeyi başlat · son 24 muma kadar gizle');
  practice.hidden = view !== 'bars' || replayEnd !== null || practiceStart(bars.length) === null;
  byId('paper-checklist-title').textContent = phrase('Before the practice decision', 'Deneme kararı öncesi kontrol');
  for (const [key,en,tr] of practiceChecks) {
    const label = byId('paper-check-' + key);
    const text = phrase(en,tr);
    if (label.textContent !== text) label.textContent = text;
  }
  const completed = paperReplayComplete===bars&&(replayEnd===null||replayEnd===bars.length);
  const playable = view === 'bars' && (replayEnd !== null || completed) && data.length >= 12;
  panel.hidden = !playable;
  if (!playable) return;
  const highest = Math.max(paperCursorHigh.get(bars) || 0, data.length);
  paperCursorHigh.set(bars, highest);
  const rewind = data.length < highest;
  const context = paperReplayContext(data);
  const checklist = byId('paper-checklist');
  const checklistKey = JSON.stringify([context.symbol, context.interval, context.broker, context.source, context.mode, context.bar?.[0]]);
  if (checklist.dataset.practiceKey !== checklistKey) {
    checklist.dataset.practiceKey = checklistKey;
    checklist.querySelectorAll('input[type=checkbox]').forEach(input => { input.checked = false; });
  }
  let saved = [];
  try { saved = readPaperDecisions(localStorage); } catch {}
  const byTime = new Map(data.map((bar,index)=>[bar[0],index]));
  const seen = saved.filter(item=>matchesPaperAnchor(item,{...context,bar:data[byTime.get(item.time)]}));
  const exact = seen.find(item => item.time===context.bar[0]);
  const last = exact || seen[0];
  const status = byId('paper-replay-status');
  byId('paper-replay-title').textContent = phrase('Paper replay decision', 'Mum tekrarında deneme kararı');
  const note = byId('paper-note');
  note.placeholder = phrase('Optional note', 'İsteğe bağlı not');
  note.setAttribute('aria-label', note.placeholder);
  const accept = byId('paper-accept');
  const skip = byId('paper-skip');
  accept.textContent = phrase('Try this scenario', 'Senaryoyu dene');
  skip.textContent = phrase('Record a skip', 'Pas geçmeyi kaydet');
  note.disabled = skip.disabled = Boolean(completed || exact || rewind || replayTimer !== null);
  accept.disabled = skip.disabled || !analysis?.setup;
  const recorded = last ? phrase('Recorded: ', 'Kayıt: ') +
    (last.decision === 'accept' ? phrase('Try ', 'Dene ') : phrase('Skip ', 'Pas geç ')) + timeLabel(last.time) + '. ' : '';
  let detail = '';
  const updates = [];
  for(const item of seen){
    if(item.decision!=='accept')continue;
    const stored = savedPaperOutcome(item);
    const outcome = stored ?? paperOutcome(item, data, context, (plan, visible, horizon) =>
      followScenario(plan, visible, horizon, { conservativeGaps: true,cadence:item.cadence,anchorTime:item.time }), byTime.get(item.time));
    if(!outcome)continue;
    if(!stored)updates.push([item,outcome]);
    if(!detail)detail=phrase('Scenario at ', 'Senaryo: ')+timeLabel(item.time)+' · '+phrase(...paperLabels[outcome.status])+
      ' · '+outcome.observed+'/'+item.horizon+phrase(' visible future candles', ' gösterilen sonraki mum')+'. ';
  }
  if(storeOutcomes)saveJournalPaperOutcomes(updates);
  const next = completed ? phrase('Replay reached the last loaded candle.', 'Tekrar son yüklü muma ulaştı.') :
    rewind ? phrase('You have already viewed later candles in this replay. Return to its farthest candle to record another decision.',
    'Bu tekrarda sonraki mumları zaten gördün. Yeni karar kaydetmek için en ileri konuma dön.') :
    exact ? phrase('Advance replay to reveal the outcome; repeat recording at this candle is disabled.',
      'Sonucu görmek için tekrarı ilerlet. Bu mumda ikinci kayıt yapılamaz.') :
    replayTimer !== null ? phrase('Pause before recording a decision.', 'Karar kaydetmek için tekrarı duraklat.') :
    phrase('Save a decision before advancing the replay. No orders are placed.', 'Tekrarı ilerletmeden önce kararını kaydet. Emir gönderilmez.');
  const text = recorded + detail + next;
  if (status.textContent !== text) status.textContent = text;
}

function recordPaperReplay(decision) {
  if (view !== 'bars' || replayEnd === null || replayTimer !== null || (paperCursorHigh.get(bars) || 0) > replayEnd) return;
  const data = revealed();
  const note = byId('paper-note');
  try {
    const draft = makePaperDecision(paperReplayContext(data), { decision, note: note.value }, crypto.randomUUID());
    if (!draft) return;
    const stored = storePaperDecision(localStorage, draft);
    if (stored === 'capacity') {
      byId('paper-replay-status').textContent = phrase('The local paper journal is full. Existing decisions were kept.',
        'Yerel deneme günlüğü dolu. Mevcut kararlar korundu.');
      return;
    }
    if (stored === 'saved') {
      note.value = '';
      document.dispatchEvent(new CustomEvent(paperReplayEvent, { detail: draft }));
    }
    renderPaperReplay(data);
  } catch {
    byId('paper-replay-status').textContent = phrase('Could not save locally. Browser storage is unavailable.',
      'Bu tarayıcıya kaydedilemedi. Yerel depolama kullanılamıyor.');
  }
}

function replaceLegacyBenchmarkLabel() {
  const validation = byId('validation');
  for (const element of [validation, ...validation.querySelectorAll('h2,h3,h4,summary,p,span,label,strong,b,legend')]) {
    const historical = [element.dataset.en, element.dataset.tr, ...[...element.childNodes]
      .filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent)];
    if (!historical.some(value => /(?:74\s*%|%\s*74)/.test(value || ''))) continue;
    const summary = /^(?:P|LABEL)$/.test(element.tagName);
    const copy = summary ? ['Compare the same rules across two separate periods.', 'Aynı kuralları iki ayrı dönemde karşılaştır.'] :
      ['Historical period comparison', 'Geçmiş dönem karşılaştırması'];
    if (element.dataset.tr !== undefined) {
      element.dataset.en = copy[0];
      element.dataset.tr = copy[1];
    }
    for (const child of element.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && /(?:74\s*%|%\s*74)/.test(child.textContent)) child.textContent = phrase(...copy);
    }
  }
}

function updateReviewOptions() {
  saveReviewPreferences();
  renderReviewControls();
  if(byId('trade-desk')?.open)tradeDesk.refresh();
  const data = revealed();
  renderReview(view === 'bars' ? analysis : null, data);
  if(chartQuestion?.historySummary)renderChartAnswer();
  renderBenchmark(data);
  renderScenarioComparison();
  renderPaperReplay(data);
  refreshFrozenTradePanel();
  draw();
}
reviewInputs(updateReviewOptions);
try{applyReviewPreferences(readReviewSettings(localStorage));}catch{}
mountPaperReplay();
replaceLegacyBenchmarkLabel();
byId('review-cost').addEventListener('input', updateReviewOptions);
byId('benchmark-archive').addEventListener('change', () => renderBenchmark(revealed()));
byId('validation').addEventListener('toggle', () => renderBenchmark(revealed()));
byId('gann-scale').addEventListener('input', draw);
byId('chart-older').addEventListener('click', () => moveChart(chartOffset + Math.ceil(chartWindow() / 2)));
byId('chart-newer').addEventListener('click', () => moveChart(chartOffset - Math.ceil(chartWindow() / 2)));
byId('chart-edge').addEventListener('click', () => moveChart(0));

const historyLabels = {
  up: ['Upper boundary', 'Üst sınır'], down: ['Lower boundary', 'Alt sınır'],
  open: ['Neither touched', 'İkisine de değmedi'], ambiguous: ['Ambiguous', 'Belirsiz sıra'],
  gap: ['Missing candles', 'Eksik mum · sonuç yok'],
};
const dateOnly = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

function drawHistoryPreview() {
  const preview = byId('history-preview');
  preview.hidden = !historyMatch;
  if (!historyMatch) return;
  const { context, width, height } = surface(byId('history-chart'));
  if (width < 40 || height < 40) return;
  byId('history-preview-title').textContent = timeLabel(historyMatch.time) + ' · ' + phrase('24 reference / ', '24 referans / ') + (historyMatch.observed??12) + phrase(' next candles',' sonraki mum');
  const highs = historyMatch.window.map((bar) => bar[2]);
  const lows = historyMatch.window.map((bar) => bar[3]);
  const high = Math.max(...highs);
  const span = high - Math.min(...lows) || 1;
  const scaleY = (price) => 8 + (high - price) / span * (height - 30);
  const step = (width - 16) / historyMatch.window.length;
  const boundary = 8 + step * 24;
  context.fillStyle = '#7baefc15';
  context.fillRect(boundary, 0, width - boundary, height - 18);
  context.strokeStyle = '#ffd49d';
  context.beginPath();
  context.moveTo(boundary, 0);
  context.lineTo(boundary, height - 18);
  context.stroke();
  historyMatch.window.forEach(([, open, top, bottom, close], index) => {
    const middle = 8 + (index + .5) * step;
    context.fillStyle = close >= open ? '#82e0bd' : '#ff829f';
    context.fillRect(middle, scaleY(top), 1, Math.max(1, scaleY(bottom) - scaleY(top)));
    context.fillRect(middle - step * .29, scaleY(Math.max(open, close)), step * .58, Math.max(1, Math.abs(scaleY(close) - scaleY(open))));
  });
  context.fillStyle = '#c6d5ed';
  context.font = '10px ui-monospace, monospace';
  context.fillText(phrase('Before match', 'Örnek öncesi'), 8, height - 5);
  if(historyMatch.observed!==0)context.fillText(phrase('Next ', 'Sonraki ')+(historyMatch.observed??12), boundary + 5, height - 5);
}

function renderHistory() {
  renderDataImports();
  const key=archiveKey();
  const archive = archives.get(key);
  updateArchiveStatus({status:archive?'ready':archiveReads.has(key)?'loading':archiveLookups.get(key)??'loading',
    candleCount:archive?.series?.length ?? (archiveLookups.get(key)==='ready'?0:undefined),
    sessionOnly:archive?.memoryOnly===true,
    symbol:currentSymbol()[0],interval:byId('lens').value,broker:archiveBroker(),filtered:true},phrase);
  const reference = historyReferenceBars();
  const anchor = reference.at(-1);
  const fileInfo = archive ? phrase('Archive', 'Arşiv') + ' · ' + (archiveBroker() ? archiveBroker() + ' · ' : '') + dateOnly(archive.series[0][0]) + ' → ' + dateOnly(archive.series.at(-1)[0]) :
    phrase('Current candle buffer only. Import CSV for older years.', 'Yalnızca yüklenen mumlar kullanılır. Eski yıllar için CSV aktar.');
  const quality = archive?.quality;
  const rows = archive?.series.length || 0;
  byId('open-broker-archive').disabled = !archive?.series.length;
  archiveWorkshop.hidden=view!=='bars'||!archive?.series.length;
  archiveWorkshop.textContent=phrase('Use this archive in Workshop','Bu arşivi Atölye’de kullan');
  updateArchiveRetry(archiveKey());
  const check = quality ? ' · ' + quality.count + phrase(' closed · ', ' kapalı · ') + quality.gaps +
    phrase(' gaps incl. market closures', ' boşluk (seans kapanışları dahil)') +
    (quality.duplicate === undefined ? '' : ' · ' + quality.duplicate +
      phrase(' duplicate rows · ', ' tekrar · ') + quality.openRows + phrase(' open rows skipped', ' açık mum atlandı')) :
    rows ? ' · ' + rows + phrase(' closed candles', ' kapalı mum') : '';
  byId('history-context').textContent = currentSymbol()[0] + ' · ' + byId('lens').value + 'm · ' + fileInfo + ' · UTC' + check +
    (anchor ? ' · ' + phrase('Reference', 'Referans') + ' ' + timeLabel(anchor[0]) : '');
  const tooShort = view === 'bars' && reference.length < historyMinimumBars;
  byId('history-run').disabled = view !== 'bars' || tooShort || Boolean(historySearch);
  const cancelHistory=byId('history-cancel');
  if(cancelHistory){
    cancelHistory.hidden=!historySearch;cancelHistory.textContent=phrase('Stop archive search','Arşiv taramasını durdur');
  }
  byId('history-price-label').hidden = byId('history-mode').value === 'pattern';
  byId('history-price').placeholder = anchor ? String(anchor[4]) : '';
  const active = !tooShort && historyResult?.reference === historyReference(reference) ? historyResult : null;
  const note = byId('history-status');
  note.textContent = historySearch ? phrase('Searching archive…', 'Arşiv taranıyor…') :
    tooShort && (historyHasCutoff() || reference.length > 0) ?
      reference.length + '/' + historyMinimumBars + phrase(' closed candles. Load more or move to a later visible candle to search.',
        ' kapanmış mum. Aramak için daha fazla mum yükle veya görünümü daha ileri bir muma taşı.') :
    historyMessage?.[language] || '';
  byId('history-view').hidden = !active || !active.result.count;
  if (!active) return;
  const { count, coverage, counts, matches } = active.result;
  if (!count) {
    note.textContent = active.result.referenceGap?
      phrase('The reference has missing candles. Use a continuous sequence to find historical analogs.',
        'Referans grafikte eksik mum var. Geçmiş benzerlik için kesintisiz mum dizisi gerekiyor.'):
      phrase('No matching examples in the selected data or time filter.', 'Seçilen veri veya zaman filtresinde eşleşme bulunamadı.');
    return;
  }
  note.textContent = count + phrase(' non-overlapping outcome windows', ' sonuç penceresi çakışmayan örnek') + ' · ' +
    coverage.map(dateOnly).join(' → ') + ' · ' + phrase('Showing ', 'Gösterilen ') + matches.length +
    (active.price ? ' · ' + phrase('Zone center ', 'Bölge merkezi ') + format(active.price) : '');
  const totals = Object.entries(counts).map(([key, value]) => {
    const group = document.createElement('div');
    group.append(Object.assign(document.createElement('dt'), { textContent: historyLabels[key][language] }),
      Object.assign(document.createElement('dd'), { textContent: count >= 20 ? value + ' · ' + Math.round(value * 100 / count) + '%' : String(value) }));
    return group;
  });
  byId('history-totals').replaceChildren(...totals);
  const resultRows=byId('history-results');
  const focused=document.activeElement;
  const focusTime=resultRows.contains(focused)?focused.dataset.historyMatchTime:null;
  let replacement=null;
  resultRows.replaceChildren(...matches.map((match) => {
    const row = document.createElement('tr');
    const first = document.createElement('td');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.historyMatchTime=String(match.time);
    if(focusTime===button.dataset.historyMatchTime)replacement=button;
    button.textContent = timeLabel(match.time);
    button.setAttribute('aria-pressed', String(historyMatch?.time === match.time));
    button.addEventListener('click', () => {
      historyMatch = match;
      byId('history-results').querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      drawHistoryPreview();
    });
    first.append(button);
    row.append(first, Object.assign(document.createElement('td'), { textContent: historyLabels[match.outcome][language] }),
      Object.assign(document.createElement('td'), { textContent: Number.isFinite(match.change)?(match.change > 0 ? '+' : '') + format(match.change) + '%':'—' }));
    return row;
  }));
  if(replacement&&document.activeElement===document.body)replacement.focus({preventScroll:true});
  drawHistoryPreview();
}

function stopHistorySearch() {
  clearTimeout(historySearchTimer);historySearchTimer=null;
  historySearch?.terminate();
  historySearch = null;
}

function clearHistory() {
  stopHistorySearch();
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  renderHistory();
}

async function restoreArchive(key) {
  const cached=archives.get(key);
  if(cached)return cached.series;
  if(archiveReads.has(key))return archiveReads.get(key);
  // The panel and an archive-only chart share the same bounded read.
  const reading=withinRequestBudget([],12000,()=>loadArchive(key)).then(series=>{
    archiveLookups.set(key,'ready');
    if(Array.isArray(series)&&series.length&&!archives.has(key)){
      const interval=Number(key.split('|')[1]);
      const gaps=series.slice(1).reduce((n,bar,index)=>n+Number(bar[0]-series[index][0]!==interval*60),0);
      archives.set(key,{series,quality:{count:series.length,gaps}});
    }
    return archives.get(key)?.series??null;
  }).catch(()=>{
    archiveLookups.set(key,'unavailable');
    return archives.get(key)?.series??null;
  }).finally(()=>{
    archiveReads.delete(key);
    if(archiveKey()===key){renderHistory();renderBenchmark(revealed());}
  });
  archiveReads.set(key,reading);
  archiveLookups.set(key,'loading');
  if(archiveKey()===key)updateArchiveRetry(key);
  return reading;
}

byId('broker-archive-name').addEventListener('change', () => {
  stopArchivePreview();archivePreviewCancelled=false;archivePreviewTimedOut=false;archivePreviewOffsetChanged=false;
  ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  clearHistory();
  restoreArchive(archiveKey());
  renderBenchmark(revealed());
});
function focusArchiveChart(){
  chart.focus({preventScroll:true});
  stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});
}

byId('open-broker-archive').addEventListener('click', () => {
  const archive = archives.get(archiveKey());
  if (!archive?.series.length) return;
  showBrokerChart(archive.series, archiveBroker(), byId('lens').value);
  focusArchiveChart();
});
const archiveWorkshop=Object.assign(document.createElement('button'),{type:'button',hidden:true});
byId('open-broker-archive').after(archiveWorkshop);
const archiveStatusRetry=Object.assign(document.createElement('button'),{type:'button',className:'archive-status-retry',hidden:true});
archiveWorkshop.after(archiveStatusRetry);
function updateArchiveRetry(key){
  const state=archiveLookups.get(key);
  const available=archives.has(key);
  const hidden=available||!['unavailable','loading'].includes(state);
  if(hidden&&document.activeElement===archiveStatusRetry){
    const next=available?byId('open-broker-archive'):archiveImportTitle;
    if(next?.getClientRects().length)next.focus({preventScroll:true});
  }
  archiveStatusRetry.hidden=hidden;
  // A pending request is not an invitation to retry, but remains focusable.
  archiveStatusRetry.setAttribute('aria-disabled',String(state==='loading'));
  archiveStatusRetry.textContent=state==='loading'?phrase('Checking archive…','Arşiv kontrol ediliyor…'):
    phrase('Retry local archive read','Yerel arşivi yeniden kontrol et');
}
archiveStatusRetry.addEventListener('click',()=>{
  if(archiveStatusRetry.hidden||archiveStatusRetry.getAttribute('aria-disabled')==='true')return;
  void restoreArchive(archiveKey());
});
archiveWorkshop.addEventListener('click',()=>{
  if(view!=='bars'||!archives.get(archiveKey())?.series?.length)return;
  byId('benchmark-archive').checked=true;
  openChartDrawer('validation');
  const target=researchControls?.load.disabled?researchControls?.preview:researchControls?.load;
  if(target){if(target===researchControls.preview)target.tabIndex=-1;target.focus();}
});
let archiveFilesToPreview = null;
let archiveFileScopeChanged = false;
const archiveFile = byId('history-file');
const archiveNote = document.createElement('p');
archiveNote.setAttribute('role', 'status');
const archivePreviewButton = Object.assign(document.createElement('button'), { type: 'button', disabled: true });
const archiveCancelPreviewButton=Object.assign(document.createElement('button'),{type:'button',id:'archive-preview-cancel',hidden:true});
const archivePreviewActions=document.createElement('div');archivePreviewActions.className='paper-replay-actions';
archivePreviewActions.append(archivePreviewButton,archiveCancelPreviewButton);
const archiveImport = document.createElement('details');
archiveImport.className = 'focus-disclosure archive-import-disclosure';
const archiveImportTitle = document.createElement('summary');
const archiveSource = document.createElement('details');
archiveSource.className = 'focus-disclosure';
const archiveSourceTitle = document.createElement('summary');
const archiveHeader = byId('history-context').parentElement;
updateArchiveStatus=createLocalWorkspaceStatus(byId('history-context'),{kind:'archive'});
const archivePicker = archiveFile.closest('label');
const archiveFields = byId('broker-history-fields');
const archiveAudit = archiveHeader.querySelector('.data-audit-card');
archiveSource.append(archiveSourceTitle, archiveFields);
archiveImport.append(archiveImportTitle, archivePicker, archiveNote, archiveSource, archivePreviewActions);
if (archiveAudit) archiveImport.append(archiveAudit);
byId('history-form').before(archiveImport);
function archiveFileScope(){
  return {symbol:currentSymbol()[0],interval:Number(byId('lens').value)};
}

let archivePreviewJob=null,archivePreviewCancelled=false,archivePreviewTimedOut=false,archivePreviewOffsetChanged=false;
function stopArchivePreview(){
  const job=archivePreviewJob;
  if(!job)return;
  archivePreviewJob=null;
  job.controller.abort();
}
byId('archive-preview-cancel')?.addEventListener?.('click',()=>{
  stopArchivePreview();archivePreviewCancelled=true;labelArchivePicker();
  archivePreviewButton.focus({preventScroll:true});
});

// UTC offset changes the meaning of unzoned rows, not the chosen CSV or
// archive key. Cancel only the old preview and leave the input focused.
function invalidateArchiveOffsetPreview(){
  const pending=pendingImports.archive;
  const prior=archivePreviewJob?.inputs??(pending&&!pending.busy?pending.inputs:null);
  if(!prior||prior[1]===brokerFields('archive')[1])return;
  stopArchivePreview();
  archivePreviewCancelled=false;archivePreviewTimedOut=false;archivePreviewOffsetChanged=true;
  ++archiveRead;
  if(!pending?.busy)pendingImports.archive=null;
  renderDataImports();
}
byId('broker-archive-offset')?.addEventListener?.('input',invalidateArchiveOffsetPreview);
byId('broker-archive-offset')?.addEventListener?.('change',invalidateArchiveOffsetPreview);

function sameArchiveFileScope(selection,scope=archiveFileScope()){
  return Boolean(selection&&selection.symbol===scope.symbol&&selection.interval===scope.interval);
}

function labelArchivePicker() {
  if(archiveFilesToPreview&&!sameArchiveFileScope(archiveFilesToPreview)){
    stopArchivePreview();
    archiveFilesToPreview=null;
    archiveFileScopeChanged=true;archivePreviewTimedOut=false;archivePreviewOffsetChanged=false;
    ++archiveRead;
  }
  archiveImportTitle.textContent = phrase('Add archive data', 'Veri ekle');
  archivePreviewButton.textContent = phrase('Preview selected files', 'Seçili dosyaları önizle');
  archiveSourceTitle.textContent = phrase('Source and timezone', 'Arşiv kaynağı ve saat dilimi');
  const selection=archiveFilesToPreview;
  archivePreviewButton.hidden = !selection;
  archivePreviewButton.disabled=Boolean(archivePreviewJob);
  const cancel=byId('archive-preview-cancel');
  if(cancel){cancel.hidden=!archivePreviewJob;cancel.textContent=phrase('Cancel preview','Önizlemeyi durdur');}
  archiveNote.textContent = archivePreviewJob ? (archivePreviewJob.checkingArchive ?
    phrase('Checking the saved archive…','Kayıtlı arşiv kontrol ediliyor…') :
    phrase('Reading CSV · ','CSV okunuyor · ')+archivePreviewJob.done+'/'+selection.files.length) :
    archivePreviewTimedOut&&selection ? phrase('The saved archive did not respond. Your CSV is still selected. Try previewing again.',
      'Kayıtlı arşiv yanıt vermedi. CSV seçimin duruyor. Önizlemeyi tekrar dene.') :
    archivePreviewOffsetChanged&&selection ? phrase('The UTC offset changed. Your CSV is still selected. Preview again with the new offset.',
      'UTC saat farkı değişti. CSV seçimin duruyor. Yeni farkla tekrar önizle.') :
    archivePreviewCancelled&&selection ? phrase('Preview stopped. The selected CSV is kept.','Önizleme durduruldu. Seçili CSV duruyor.') : selection ?
    selection.symbol+' · '+selection.interval+phrase(' min',' dk')+' · '+selection.files.length+
      phrase(' CSV file(s) selected. Set the source before previewing.', ' CSV seçildi. Önizlemeden önce veri kaynağını kontrol et.') :
    archiveFileScopeChanged?phrase('Symbol or timeframe changed. Select the matching CSV again before previewing.',
      'Sembol veya zaman dilimi değişti. Önizleme için eşleşen CSV’yi yeniden seç.'):'';
}
archiveFile.addEventListener('change', (event) => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  if (!files.length) return;
  stopArchivePreview();archivePreviewCancelled=false;archivePreviewTimedOut=false;archivePreviewOffsetChanged=false;
  ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  archiveFilesToPreview = {...archiveFileScope(),files};
  archiveFileScopeChanged=false;
  archiveSource.open = true;
  archivePreviewButton.disabled = false;
  labelArchivePicker();
});
archivePreviewButton.addEventListener('click',previewArchiveFiles);
async function previewArchiveFiles({fromAdam=false,signal}={}){

  const selection=archiveFilesToPreview;
  if(!sameArchiveFileScope(selection)){labelArchivePicker();return;}
  if(archivePreviewJob||pendingImports.archive?.busy||signal?.aborted)return;
  const files=selection.files;
  const inputs = brokerFields('archive');
  const job={controller:new AbortController(),done:0,inputs};
  const abort=()=>{if(archivePreviewJob===job){stopArchivePreview();archivePreviewCancelled=true;labelArchivePicker();}};
  signal?.addEventListener('abort',abort,{once:true});
  archivePreviewJob=job;archivePreviewCancelled=false;archivePreviewTimedOut=false;archivePreviewOffsetChanged=false;
  const version = ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  const key = archiveKey();
  const interval = Number(byId('lens').value);
  const current=()=>archivePreviewJob===job&&version===archiveRead&&key===archiveKey()&&archiveFilesToPreview===selection&&
    sameArchiveFileScope(selection)&&brokerFields('archive').every((value,index)=>value===inputs[index]);
  try {
    if (files.reduce((size, file) => size + file.size, 0) > 20000000) throw new Error('size');
    const parsed = [];
    for (const file of files) {
      const incoming = await parseCsvFile(file, interval, inputs, true, job.controller.signal,fromAdam?selection.symbol:undefined);
      if (!current()) return;
      parsed.push(incoming);job.done++;labelArchivePicker();
    }
    job.checkingArchive=true;labelArchivePicker();
    let memoryOnly = false;
    const before = await withinRequestBudget([job.controller.signal],12000,()=>loadArchive(key)).then(series => series ?? []).catch(error => {
      if(error?.message==='archive-invalid'||error?.name==='TimeoutError'||job.controller.signal.aborted)throw error;
      memoryOnly = true;
      return archives.get(key)?.series ?? [];
    });
    if (!current()) return;
    if(fromAdam){
      const sources=new Set(parsed.map(x=>x.identity?.source??null));
      if(sources.size>1)throw Error('csv-identity');
    }
    const plan = planArchiveImport(before, parsed, interval);
    pendingImports.archive = { fromAdam,identity:parsed[0]?.identity??null,key, interval, inputs, version, before, prior: archives.get(key),
      zone: inputs[1] || 'UTC', label: inputs[0], memoryOnly, plan, symbol: selection.symbol };
    renderDataImports();
  } catch (error) {
    if (!current()) return;
    if(job.checkingArchive&&error?.name==='TimeoutError'){archivePreviewTimedOut=true;return;}
    clearHistory();
    const errors = {
      'archive-invalid':['The saved archive has invalid candles. No data were changed. Select a different archive to import.',
        'Kayıtlı arşivde geçersiz mumlar var. Veri değiştirilmedi. İçe aktarmak için farklı bir arşiv seç.'],
      short: ['Use at least 36 closed candles.', 'En az 36 kapanmış mum kullan.'],
      interval: ['Archive interval does not match the selected chart.', 'Arşivin zaman dilimi seçilen grafikle eşleşmiyor.'],
      'interval-grid': ['This file starts candles at different times. No archive was changed. Check the timeframe and broker timezone.',
        'Dosyadaki mum açılış saatleri arşivle uyuşmuyor. Hiçbir arşiv değişmedi; zaman dilimini ve aracı kurum saatini kontrol et.'],
      size: ['Use a CSV under 20 MB and 160,000 rows.', '20 MB ve 160.000 satır altında bir CSV kullan.'],
    };
    historyMessage = brokerImportIssue(error) || errors[error.message] || ['Check CSV dates, duplicates and OHLC columns.', 'CSV tarihlerini, tekrarları ve OHLC sütunlarını kontrol et.'];
  } finally {
    signal?.removeEventListener('abort',abort);
    if(archivePreviewJob===job){
      const restoreFocus=archivePreviewTimedOut&&document.activeElement===byId('archive-preview-cancel');
      archivePreviewJob=null;labelArchivePicker();
      if(restoreFocus)archivePreviewButton.focus({preventScroll:true});
    }
  }
  renderHistory();
}

function adamArchiveScope(){
  if(view!=='bars'||state!=='ready'||replayEnd!==null||chartOffset!==0||pairWorkspace?.isOpen()||
    String(byId('lens').value)!==String(loadedInterval))return null;
  return JSON.stringify([chartTabOwner(),archiveKey(),brokerFields('archive')]);
}
async function runAdamArchiveCsv(command){
  const scope=adamArchiveScope();
  const say=(en,tr,kind='notice',extra={})=>{
    chartQuestion={archiveCsv:{text:phrase(en,tr),kind,...extra}};
    renderChartAnswer();
  };
  if(!scope){say('Open a single ready candle chart first. No archive changed.',
    'Önce tek bir hazır mum grafiği aç. Arşiv değişmedi.');return;}
  if(command==='select'){
    const opened=openArchiveCsvPicker();
    say(opened?'Choose a CSV for this chart, return to chat, then say “Preview CSV”. Saving requires a separate confirmation.':
      'The file selector is unavailable.',opened?'Bu grafik için CSV’yi seç, sohbete dön ve “CSV önizle” yaz. Kaydetmek ayrı onay ister.':
      'Dosya seçici kullanılamıyor.');
    return;
  }
  if(command==='cancel'){
    const record=dataImportControls('archive').pending;
    if(!record?.fromAdam||record.busy){
      say('No chat CSV preview to cancel.','Sohbetten oluşturulmuş iptal edilebilir CSV önizlemesi yok.');return;
    }
    cancelDataImport('archive');
    say('CSV preview cancelled. Your file selection is kept.','CSV önizlemesi iptal edildi. Dosya seçimin duruyor.');return;
  }
  if(command==='preview'){
    const selection=archiveFilesToPreview;
    if(!sameArchiveFileScope(selection)){
      say('No matching file selected. First ask “Import CSV” and choose the file.',
        'Bu grafik için dosya seçilmedi. Önce “CSV içe aktar” yaz ve dosyayı seç.');return;
    }
    if(archivePreviewJob||pendingImports.archive?.busy||pendingImports.archive&&!pendingImports.archive.fromAdam){
      say('Finish or close the existing archive preview first. Nothing was changed.',
        'Önce açık arşiv önizlemesini tamamla veya kapat. Veri değişmedi.');return;
    }
    const controller=new AbortController();
    say('Checking the selected CSV…','Seçtiğin CSV kontrol ediliyor…','working');
    const turn=chartQuestion;turn.dialogueJob=controller;
    await previewArchiveFiles({fromAdam:true,signal:controller.signal});
    if(chartQuestion!==turn||controller.signal.aborted)return;
    const record=dataImportControls('archive').pending;
    if(scope!==adamArchiveScope()||selection!==archiveFilesToPreview){
      say('The chart or selection changed. Preview again.','Grafik veya dosya seçimi değişti. Yeniden önizle.');return;
    }
    if(!record){
      const issue=Array.isArray(historyMessage)?historyMessage[language]:null;
      say(issue||'No valid archive preview could be prepared.',issue||'Geçerli bir arşiv önizlemesi hazırlanamadı.');return;
    }
    const label=[record.symbol,record.interval+phrase('m',' dk'),record.label||phrase('local archive','yerel arşiv'),record.zone].join(' · ');
    const files=selection.files.length,adds=record.plan.newBars;
    const eligibility=checkAdamArchivePlan(record,Date.now());
    const rows=[label,phrase(files+' file(s) · '+adds+' new candles',files+' dosya · '+adds+' yeni mum')];
    if(record.identity)rows.push(phrase('CSV source: ','CSV kaynağı: ')+record.identity.source);
    else rows.push(phrase('The file does not identify its symbol; check the chart above.',
      'Dosyada sembol bilgisi yok; yukarıdaki grafiği kontrol et.'));
    if(eligibility==='conflict')rows.push(phrase('Existing candles conflict. I will not overwrite them.',
      'Mumlar çelişiyor. Mevcut verilerin üzerine yazmayacağım.'));
    else if(eligibility==='unchanged')rows.push(phrase('There are no new candles to add.','Eklenecek yeni mum yok.'));
    else rows.push(phrase('To save, type “Confirm CSV import” within 3 minutes.',
      'Kaydetmek için 3 dakika içinde “CSV aktarımını onayla” yaz.'));
    rows.push(phrase('No archive data was saved.','Henüz arşive veri kaydedilmedi.'));
    const message=rows.join('\n');
    if(eligibility!=='ready')cancelDataImport('archive');
    say(message,message,'ready',eligibility==='ready'?{scope,record,selection,at:Date.now()}:{});
    return;
  }
  const q=chartQuestion?.archiveCsv;
  const record=dataImportControls('archive').pending;
  if(!q?.record||q.record!==record||q.selection!==archiveFilesToPreview||q.scope!==scope||
     checkAdamArchivePlan(record,Date.now(),q.at)!=='ready'){
    say('There is no matching, current preview. No archive data was saved.',
      'Bu grafik için geçerli ve güncel önizleme yok. Arşive veri kaydedilmedi.');return;
  }
  say('Saving this verified archive preview…','Doğrulanan arşiv önizlemesi kaydediliyor…','working');
  const turn=chartQuestion;
  await applyDataImport('archive');
  if(chartQuestion!==turn)return;
  const saved=lastArchiveImport?.plan===record.plan&&lastArchiveImport.key===record.key&&
    archives.get(record.key)?.series===record.plan.series;
  if(!saved){
    say('Archive save was not verified. Check the archive before retrying.',
      'Arşiv kaydı doğrulanmadı. Yeniden denemeden önce arşivi kontrol et.');return;
  }
  const label=record.symbol+' · '+record.interval+phrase('m',' dk')+' · '+record.plan.newBars+
    phrase(' new candles',' yeni mum');
  const detail=record.memoryOnly?phrase('Saved for this tab session only.','Yalnız bu sekmenin oturumuna kaydedildi.'):
    phrase('Archive saved on this device.','Arşiv bu cihaza kaydedildi.');
  say(label+'\n'+detail,label+'\n'+detail,'ready');
}

function currentImportScope(record, role) {
  return record.symbol === currentSymbol()[0] && record.interval === Number(byId('lens').value) &&
    (role === 'chart' ? record.version === chartUpload : record.key === archiveKey() && record.version === archiveRead) &&
    brokerFields(role).every((value, index) => value === record.inputs[index]);
}

function dataImportControls(role) {
  const record=pendingImports[role];
  const pending=record&&currentImportScope(record,role)?record:null;
  const last=role==='archive'&&lastArchiveImport?.key===archiveKey()?lastArchiveImport:null;
  // The panel and its actions must agree about which series belongs to this chart.
  const undo=last&&record?.busy?{...last,busy:true}:last;
  return {pending,undo};
}

function renderDataImports() {
  labelArchivePicker();
  for(const role of ['chart','archive']){
    const {pending,undo}=dataImportControls(role);
    updateImportAudit(importUI.preview[role],pending,undo,phrase,timeLabel);
  }
}

function cancelDataImport(role) {
  const {pending}=dataImportControls(role);
  if(!pending||pending.busy)return;
  pendingImports[role] = null;
  renderDataImports();
}

function exportPreImport(role) {
  const {pending,undo}=dataImportControls(role);
  const record=pending??undo;
  if (!record?.before?.length) return;
  const chunks = ['time,open,high,low,close\n', ...record.before.map(bar => bar.join(',') + '\n')];
  const url = URL.createObjectURL(new Blob(chunks, { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'adam-archive-before-' + record.symbol.replace(/[^a-z0-9]/gi,'-') + '-' + record.interval + 'm.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function applyDataImport(role) {
  const record = pendingImports[role];
  if (!record || record.busy || record.plan.batchConflicts || !currentImportScope(record,role)) return;
  if (role === 'chart') {
    pendingImports.chart = null;
    log('CSV loaded for ' + record.symbol, record.symbol + ' için CSV yüklendi');
    showBrokerChart(record.plan.series, record.label, record.interval);
    renderDataImports();
    return;
  }
  record.busy = true;
  renderDataImports();
  const { key, interval, before, memoryOnly, plan } = record;
  try {
    if (memoryOnly) {
      if (!sameSeries(archives.get(key)?.series ?? [], before)) throw new Error('archive-changed');
    } else await replaceArchiveIfUnchanged(key, before, plan.series);
    archives.set(key, { memoryOnly, series: plan.series, quality: {
      count: plan.series.length, gaps: plan.series.slice(1).reduce((n,bar,index)=>n+(bar[0]-plan.series[index][0]>interval*60),0),
      duplicate: plan.duplicates, openRows: plan.openRows,
    } });
    contextSeries.clear();
    lastArchiveImport = { ...record, busy: false, after: plan.series };
    if (key === archiveKey()) {
      clearHistory();
      historyMessage = memoryOnly
        ? ['Saved for this session only; permanent storage unavailable.', 'Kalıcı depolama yok; sadece bu oturuma kaydedildi.']
        : ['Archive saved. Undo is available for this session.', 'Arşiv kaydedildi. Bu oturumda geri alabilirsin.'];
    }
  } catch (error) {
    if (key === archiveKey()) historyMessage = error.message === 'archive-changed'
      ? ['The archive changed elsewhere. Reopen the CSV to check a new preview.', 'Arşiv başka yerde değişti. Yeni önizleme için CSV’yi tekrar aç.']
      : ['Archive save failed; nothing was replaced.', 'Arşiv kaydedilemedi; hiçbir kayıt değiştirilmedi.'];
  } finally {
    if (pendingImports.archive === record) pendingImports.archive = null;
    updateNavigation();
    renderHistory();
    renderBenchmark(revealed());
  }
}

async function undoDataImport(role) {
  const record = lastArchiveImport;
  if (role !== 'archive' || !record || record.busy || record.key !== archiveKey() ||
    dataImportControls(role).pending || pendingImports.archive?.busy) return;
  record.busy = true;
  renderDataImports();
  try {
    if (record.memoryOnly) {
      if (!sameSeries(archives.get(record.key)?.series ?? [], record.after)) throw new Error('archive-changed');
    } else await replaceArchiveIfUnchanged(record.key, record.after, record.before);
    if (!record.before.length) archives.delete(record.key);
    else archives.set(record.key, record.prior?.series === record.before ? record.prior : { memoryOnly: record.memoryOnly, series: record.before });
    contextSeries.clear();
    if (record.key === archiveKey()) {
      clearHistory();
      historyMessage = ['Last archive import undone.', 'Son arşiv aktarımı geri alındı.'];
    }
  } catch {
    if (record.key === archiveKey()) historyMessage = [
      'Could not undo because the archive changed or storage is unavailable. Download your pre-import CSV.',
      'Arşiv değişti veya depolama kullanılamıyor; geri alınamadı. Aktarım öncesi CSV’yi indir.',
    ];
    record.busy = false;
    renderHistory();
    return;
  }
  lastArchiveImport = null;
  updateNavigation();
  renderHistory();
  renderBenchmark(revealed());
}

function readAlignedContext(cutoff, retryLocalFailures = false) {
  const [symbol] = currentSymbol();
  const baseInterval = Number(loadedInterval);
  const broker = chartBroker;
  const liveSource = source === 'CSV' ? '' : source;
  const raw = new Map([[baseInterval,bars]]);
  const statuses = new Map();
  for (const interval of contextIntervals) {
    if (interval === baseInterval) continue;
    if ((!liveSource && !broker) || (liveSource && !isLiveInterval(interval))) continue;
    const archive = brokerArchiveKey(symbol, interval, broker);
    if (broker && archives.get(archive)?.series.length) {
      raw.set(interval, archives.get(archive).series);
      continue;
    }
    const key = (liveSource || 'broker:' + normalizeBroker(broker)) + '|' + symbol + '|' + interval;
    let cached = contextSeries.get(key);
    if (!cached || (retryLocalFailures && !liveSource && cached.failed) ||
        (liveSource && !cached.pending && Date.now() - cached.time > 300000)) {
      cached = { pending: true, time: Date.now() };
      contextSeries.set(key,cached);
      if (contextSeries.size > 30) contextSeries.delete(contextSeries.keys().next().value);
      const entry = cached;
      const instrument=currentSymbol();
      const result = liveSource
        ? withinRequestBudget([],9000,active=>fetchBars(instrument,String(interval),active)).then(data => data.source === liveSource ? data.series : null)
        : withinRequestBudget([],12000,()=>loadArchive(archive));
      result.then(series => { entry.series = Array.isArray(series) ? series : null; })
        .catch(() => { if (!liveSource) entry.failed = true; })
        .finally(() => {
          entry.pending = false;
          if (importUI.details.open && contextSeries.get(key) === entry) updateNavigation();
        });
    }
    if (cached.series?.length) raw.set(interval,cached.series);
    if (cached.pending) statuses.set(interval,'pending');
    else if (cached.failed) statuses.set(interval,'unavailable');
  }
  return alignClosedContext(raw, cutoff).map(row => statuses.has(row.minutes) ?
    {minutes:row.minutes,kind:statuses.get(row.minutes)} : row);
}

const historyCancelButton=Object.assign(document.createElement('button'),{id:'history-cancel',type:'button',hidden:true});
byId('history-run').after(historyCancelButton);
historyCancelButton.addEventListener('click',()=>{
  if(!historySearch)return;
  stopHistorySearch();
  historyMessage=['Archive search stopped. You can run it again.','Arşiv taraması durduruldu. Tekrar başlatabilirsin.'];
  renderHistory();
  byId('history-run').focus({preventScroll:true});
});
byId('history-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const reference = historyReferenceBars();
  if (view !== 'bars' || reference.length < historyMinimumBars || historySearch) return;
  const interval = Number(byId('lens').value);
  const series = historySearchSeries(reference);
  const mode = byId('history-mode').value;
  const price = mode === 'zone' ? (Number(byId('history-price').value) || reference.at(-1)[4]) : null;
  const options = { mode, price, season: byId('history-season').value, interval };
  const key = historyReference(reference);
  let worker;
  try {
    worker = new Worker(new URL('./history-worker.js?v=99341', import.meta.url), { type: 'module' });
    historySearch = worker;
    historyMessage = null;
    historyResult = null;
    historyMatch = null;
    renderHistory();
    const finish = ({ result } = {}, timedOut = false) => {
      if (historySearch !== worker) return;
      stopHistorySearch();
      if (historyReference() === key && view === 'bars') {
        historyMessage = result ? null : timedOut?
          ['History search timed out. Try a smaller range or run it again.', 'Arşiv taraması zamanında bitmedi. Daha kısa bir aralıkla veya aynı aralıkta tekrar dene.']:
          ['History search could not finish. Try again.', 'Arşiv taraması tamamlanamadı. Tekrar dene.'];
        historyResult = result ? { reference: key, price, result } : null;
        historyMatch = result?.matches?.[0] ?? null;
      }
      renderHistory();
    };
    worker.addEventListener('message', ({ data }) => finish(data), { once: true });
    worker.addEventListener('error', () => finish(), { once: true });
    worker.addEventListener('messageerror', () => finish(), { once: true });
    historySearchTimer=setTimeout(()=>finish({},true),25000);
    worker.postMessage({ series, reference, options });
  } catch {
    stopHistorySearch();
    historyMessage = ['History search is unavailable in this browser.', 'Bu tarayıcıda arşiv taraması başlatılamadı.'];
    renderHistory();
  }
});
['history-mode', 'history-season', 'history-price'].forEach((id) => byId(id).addEventListener('change', clearHistory));
new ResizeObserver(drawHistoryPreview).observe(byId('history-chart'));

const trackingNames = {
  waiting: ['Waiting for entry', 'Giriş bekleniyor'], active: ['Triggered · watching levels', 'Tetiklendi · seviyeler izleniyor'],
  target: ['Target reached', 'Hedefe ulaştı'], stop: ['Stop touched', 'Stop seviyesine değdi'],
  cancelled: ['Invalidated before entry', 'Girişten önce geçersiz kaldı'], ambiguous: ['Order unknown in the same candle', 'Aynı mumda temas sırası bilinmiyor'],
  expired: ['No entry in its window', 'Pencerede tetiklenmedi'], unresolved: ['Open at window end', 'Pencere sonunda açık'],
  gap: ['Candle gap · result unknown', 'Veri aralığı eksik · sonuç bilinmiyor'],
};

function hasTrackableLevels(entry) {
  return entry?.id && entry.origin !== 'image' && (entry.side === 1 || entry.side === -1) && Array.isArray(entry.levels) &&
    entry.levels.length === 3 && entry.levels.every(Number.isFinite);
}

function matchingTrackPosition(entry, data) {
  if (!hasTrackableLevels(entry) || view !== 'bars' || entry.symbol !== currentSymbol()[0] || entry.source !== source ||
      (entry.interval && entry.interval !== loadedInterval + 'm') ||
      (entry.broker && normalizeBroker(entry.broker) !== normalizeBroker(chartBroker))) return -1;
  return data.findIndex((bar) => bar[0] === entry.time && Array.isArray(entry.anchor) &&
    entry.anchor.length === 4 && entry.anchor.every((value, index) => value === bar[index + 1]));
}

function trackStatus(entry, data, position) {
  const [entryLevel, stop, target] = entry.levels;
  const cadence = entry.cadence;
  const length = entry.horizon || reviewHorizon;
  const future = data.slice(position + 1, position + 1 + length);
  const gap = cadence > 0 ? future.findIndex((bar, index) => bar[0] - data[position + index][0] > cadence * 2) : -1;
  const observed = gap < 0 ? future : future.slice(0, gap);
  const ruleVersion=entry.ruleVersion||legacyScenarioRuleVersion;
  const outcome = followScenario({ entry: entryLevel, stop, target, direction: entry.side, mode: entry.mode }, observed, length,
    {ruleVersion,conservativeGaps:ruleVersion!==legacyScenarioRuleVersion,cadence,anchorTime:entry.time});
  if (gap >= 0 && ['waiting', 'active'].includes(outcome.status)) return { ...outcome, status: 'gap', observed: observed.length };
  const result = { ...outcome, observed: observed.length };
  if (Number.isFinite(result.outcomeTime)) {
    const key = journalKey + '-result-' + entry.id;
    try {
      const serialized = JSON.stringify(result);
      if (localStorage.getItem(key) !== serialized) localStorage.setItem(key, serialized);
    } catch {}
  }
  return result;
}

function trackText(result, entry) {
  const time = result.outcomeTime ?? result.triggerTime;
  return (trackingNames[result.status]?.[language]??phrase('Unknown rule or outcome','Bilinmeyen kural veya sonuç')) + ' · ' + result.observed + '/' + (entry?.horizon || reviewHorizon) +
    phrase(' closed candles', ' kapanmış mum') + (time ? ' · ' + timeLabel(time) : '');
}

function renderTracking() {
  tracked = null;
  const entry = journal.find((item) => item.id === activeTrackId);
  const data = revealed();
  const position = matchingTrackPosition(entry, data);
  const panel = byId('tracked-setup');
  panel.hidden = position === -1;
  if (panel.hidden) return;
  const result = trackStatus(entry, data, position);
  tracked = { entry, position, result };
  byId('tracked-state').textContent = trackingNames[result.status]?.[language]??phrase('Unknown rule or outcome','Bilinmeyen kural veya sonuç');
  byId('tracked-detail').textContent = entry.symbol + ' · ' + setupName(entry.mode) + ' · ' + trackText(result, entry);
}

function journalReplayAvailability(entry,data=bars){
  const position=matchingTrackPosition(entry,data);
  // moveReplay clamps to a 12-candle minimum. Never show later candles
  // as if they were available at a saved decision before that minimum.
  if(position<0)return {kind:'unmatched',position};
  if(position+1<12)return {kind:'short-history',position};
  if(position+1>=data.length)return {kind:'no-later-bar',position};
  return {kind:'ready',position};
}

function openTrack(entry) {
  const current=journal.find(item=>item.id===entry.id);
  const availability=journalReplayAvailability(current);
  if(availability.kind!=='ready')return;
  activeTrackId = current.id;
  spotlight = '';
  enabled.add('levels');
  moveReplay(availability.position + 1);
  byId('replay').open = true;
  closeChartDrawer();
  focusArchiveChart();
}

function recordedJournalOutcome(entry) {
  try {
    const stored = JSON.parse(localStorage.getItem(journalKey + '-result-' + entry.id) || 'null');
    const result = validateJournalOutcome(stored, entry);
    if (result) return result;
  } catch {}
  return validateJournalOutcome(restoredJournalOutcomes[entry.id], entry);
}

function allJournalOutcomes() {
  const out = Object.create(null);
  for (const entry of journal) {
    const result = recordedJournalOutcome(entry);
    if (result) out[entry.id] = result;
  }
  return out;
}

function ensureCurrentJournal() {
  if(journalStorageBaseline===undefined)throw new Error('journal-unavailable');
  if(localStorage.getItem(journalKey)!==journalStorageBaseline)throw new Error('journal-changed');
}
const journalChangedMessage=['Journal changed in another tab. Refresh this page before saving or restoring.',
  'Günlük başka bir sekmede değişti. Kaydetmeden veya geri yüklemeden önce bu sayfayı yenile.'];

const journalExportChanged=['The journal changed in another tab. Reload to include those changes before exporting.',
  'Günlük başka bir sekmede değişti. Bu kayıtları da yedeğe almak için sayfayı yenile ve tekrar dışa aktar.'];
const journalExportUnavailable=['The current journal could not be verified. No backup was created.',
  'Güncel günlük doğrulanamadı. Yedek dosyası oluşturulmadı.'];

function persistJournal(entries, outcomes = restoredJournalOutcomes,
  paper = backedUpPaperDecisions, paperResults = journalPaperOutcomes) {
  // One browser write keeps the imported scenario, decision, and outcome changes together.
  const payload = { ...makeJournalBackup([], null), entries, results: outcomes, paper, paperResults };
  const serialized=JSON.stringify(payload);
  ensureCurrentJournal();
  localStorage.setItem(journalKey,serialized);
  journalStorageBaseline=serialized;
  journalReadStatus='ready';
  journal = entries;
  restoredJournalOutcomes = outcomes;
  backedUpPaperDecisions = paper;
  journalPaperOutcomes = paperResults;
}

function savedPaperOutcome(entry,{includeFuture=false}={}) {
  const result = validateJournalOutcome(journalPaperOutcomes[entry?.id], entry);
  if (!result || result.observed > entry.horizon) return null;
  if(!includeFuture&&journalOutcomeAfterReplay(entry,result))return null;
  return result;
}

function saveJournalPaperOutcomes(updates) {
  if(!updates.length)return;
  const entries = updates.flatMap(([entry,outcome])=>{
    if(entry?.decision!=='accept' || validateJournalOutcome(journalPaperOutcomes[entry.id],entry))return [];
    const result=validateJournalOutcome(outcome,entry);
    return result && result.observed<=entry.horizon ? [[entry.id,result]] : [];
  });
  if(!entries.length)return;
  try {
    const details = Object.assign(Object.create(null), journalPaperOutcomes, Object.fromEntries(entries));
    persistJournal(journal, restoredJournalOutcomes, backedUpPaperDecisions, details);
    if (byId('journal').open) renderJournal();
  } catch(error) { if(error.message==='journal-changed')setJournalBackupStatus(journalChangedMessage); }
}

function setJournalBackupStatus(message) {
  journalBackupStatus = message;
  renderJournalBackupLabels();
}

function renderJournalBackupLabels() {
  if (!journalControls) return;
  const { symbolLabel, intervalLabel, status, imageButton } = journalControls;
  labelLocalBackup(journalControls.backupUI, phrase);
  journalControls.shortcuts.forEach(refresh => refresh(phrase));
  journalControls.filterHeading.textContent = phrase('Filters', 'Filtreler');
  journalControls.clearFilters.textContent=phrase('Clear filters','Filtreleri temizle');
  journalControls.noteHeading.textContent = phrase('Add a scenario note', 'Senaryoya not ekle');
  journalControls.paperHeading.textContent = phrase('Paper decisions', 'Deneme kararları');
  symbolLabel.textContent = phrase('Symbol', 'Sembol');
  intervalLabel.textContent = phrase('Timeframe', 'Zaman dilimi');
  status.textContent = journalBackupStatus ? phrase(...journalBackupStatus) : '';
  journalControls.safety?.refresh(phrase,{journalAvailable:journalReadStatus==='ready'});
  if (imageButton) imageButton.textContent = phrase('Save screenshot reading', 'Görsel okumasını kaydet');
}

const currentJournalSymbol = '@@current-chart';
function setJournalFilter(select, values, all, extra = []) {
  const value = select.value;
  const choices=[[all,''],...extra,...values.map(key=>[key,key])];
  // A data refresh must not turn an explicit filter into an all-market view.
  if(value&&!choices.some(([,key])=>key===value))choices.push([
    value+phrase(' · no records',' · kayıt yok'),value]);
  const existing=Array.from(select.options);
  if(choices.length===existing.length&&choices.every(
    ([label,key],i)=>existing[i].value===key&&existing[i].textContent===label))return;
  select.replaceChildren(...choices.map(([label,key])=>Object.assign(document.createElement('option'),
    {textContent:label,value:key})));
  select.value=value;
}

function renderJournal() {
  const list=byId('journal-list');
  const focused=document.activeElement;
  const replayFocusKey=focused?.dataset.journalReplay;
  let nextReplayFocus=null;
  renderJournalBackupLabels();
  const controls = journalControls;
  let paper = [];
  try { paper = readPaperDecisions(localStorage); } catch {}
  const recordsForFilters = [...journal, ...paper.map(entry => ({ ...entry, interval: entry.interval + 'm' }))];
  const linkedScenarios = indexLinkedJournalRecords(journal);
  const linkedPaper = indexLinkedJournalRecords(paper);
  const onlyCurrent = byId('journal-symbol-only').checked;
  if (controls) {
    setJournalFilter(controls.symbol, [...new Set(recordsForFilters.map(entry => entry.symbol))].filter(value => value !== currentJournalSymbol).sort(),
      phrase('All symbols', 'Tüm semboller'), [[phrase('Current chart only', 'Yalnızca açık grafik'), currentJournalSymbol]]);
    if (onlyCurrent) controls.symbol.value = currentJournalSymbol;
    else if (controls.symbol.value === currentJournalSymbol) controls.symbol.value = '';
    setJournalFilter(controls.interval, [...new Set(recordsForFilters.map(journalInterval).filter(Boolean))]
      .sort((a, b) => parseInt(a) - parseInt(b)), phrase('All timeframes', 'Tüm zaman dilimleri'));
  }
  const preferredSymbol = onlyCurrent ? currentSymbol()[0] : (controls?.symbol.value || '');
  const preferredInterval = controls?.interval.value;
  const entries = journal.filter(entry => (!preferredSymbol || entry.symbol === preferredSymbol) &&
    (!preferredInterval || journalInterval(entry) === preferredInterval));
  if(controls?.clearFilters)controls.clearFilters.hidden=!(preferredSymbol||preferredInterval);
  const visiblePaperCount=paper.filter(entry=>(!preferredSymbol||entry.symbol===preferredSymbol)&&
    (!preferredInterval||journalInterval({...entry,interval:entry.interval+'m'})===preferredInterval)).length;
  byId('journal-count').textContent=describeLocalWorkspaceStatus('journal',{status:journalReadStatus,journalCount:journal.length,
    paperCount:paper.length,visibleCount:entries.length+visiblePaperCount,filtered:Boolean(preferredSymbol||preferredInterval)},phrase);
  const nodes = entries.map((entry) => {
    const item = document.createElement('li');
    const header = document.createElement('strong');
    const title = entry.side === 1 ? phrase('Bullish', 'Yükseliş') :
      entry.side === -1 ? phrase('Bearish', 'Düşüş') : phrase('Wait', 'Bekle');
    const imageEntry = entry.origin === 'image';
    header.textContent = [entry.symbol, journalInterval(entry), entry.mode ? setupName(entry.mode) : '',
      imageEntry ? phrase('Screenshot reading', 'Görsel okuması') : title].filter(Boolean).join(' · ');
    if(replayFocusKey&&entry.id===replayFocusKey){
      header.tabIndex=-1;header.dataset.journalReplay=entry.id;nextReplayFocus=header;
    }
    const detail = document.createElement('p');
    detail.textContent = [timeLabel(entry.time), entry.source].join(' · ');
    item.append(header, detail);
    appendJournalDecisionSnapshot(item,entry.decisionContext,{phrase,timeLabel});
    if (Array.isArray(entry.levels) && entry.levels.length === 3 && entry.levels.every(Number.isFinite)) {
      const levels = document.createElement('p');
      levels.textContent = [phrase('Entry', 'Giriş'), 'SL', 'TP'].map((label, index) => label + (imageEntry ? ' ≈ ' : ' ') + priceText(entry.levels[index], entry.symbol)).join(' · ');
      item.append(levels);
    }
    if (typeof entry.note === 'string' && entry.note) {
      const note = document.createElement('p');
      note.textContent = entry.note;
      item.append(note);
    }
    if (imageEntry && entry.image) {
      const { bodies, axis, match, source: from, start, end } = entry.image;
      const evidence = document.createElement('p');
      evidence.textContent = [
        bodies + phrase(' candle traces', ' mum izi'),
        axis === 'missing' ? phrase('No reliable price scale', 'Güvenilir fiyat ölçeği yok') :
          axis === 'manual' ? phrase('Manual scale', 'Elle ayarlanan ölçek') : phrase('Approximate price scale', 'Yaklaşık fiyat ölçeği'),
        match === 'match' ? [phrase('Likely historical match', 'Olası geçmiş veri eşleşmesi'), from, timeLabel(start) + ' → ' + timeLabel(end)].filter(Boolean).join(' · ') :
          phrase('Historical match unconfirmed', 'Geçmiş veri eşleşmesi doğrulanmadı'),
      ].join(' · ');
      item.append(evidence);
      if (entry.image.provenance === 'other-source') {
        const warning = document.createElement('p');
        warning.textContent = phrase('Different-source similarity, not a linked broker chart.',
          'Farklı kaynak benzerliği; aracı kurum grafiğine bağlanmadı.');
        item.append(warning);
      }
      if (entry.image.candles?.length && entry.image.contextCheck === 'consistent') {
        appendJournalImageLinks(item, entry, linkedScenarios, linkedPaper);
      }
    }
    if (hasTrackableLevels(entry)) {
      const inReplay = replayEnd !== null && entry.symbol === currentSymbol()[0];
      const data = inReplay?bars.slice(0,Math.max(0,visibleCandleEnd())):revealed();
      const asOf = matchingTrackPosition(entry, data);
      const replayAvailability=journalReplayAvailability(entry);
      const available=replayAvailability.position;
      const known = recordedJournalOutcome(entry);
      const recorded = known&&!journalOutcomeAfterReplay(entry,known)?known:null;
      const stateLine = document.createElement('p');
      stateLine.className = 'journal-state';
      stateLine.textContent = asOf >= 0 ? trackText(trackStatus(entry, data, asOf), entry) :
        available >= 0 ? phrase('Scenario is ahead of the replay cursor.', 'Senaryo mum tekrarının ileriki bir noktasında.') :
          recorded ? phrase('Recorded result: ', 'Kayıtlı sonuç: ') + trackText(recorded, entry) :
          phrase('Open its symbol, interval and matching candles to track it.', 'Takip için aynı sembolü, zaman dilimini ve eşleşen mumları aç.');
      item.append(stateLine);
      if (replayAvailability.kind==='ready') {
        const actions = document.createElement('div');
        actions.className = 'journal-actions';
        const replay = document.createElement('button');
        replay.type = 'button';
        replay.dataset.journalReplay=entry.id;
        if(replayFocusKey&&entry.id===replayFocusKey)nextReplayFocus=replay;
        replay.textContent = phrase('Replay this setup', 'Bu kurulumu tekrar oynat');
        replay.addEventListener('click', () => openTrack(entry));
        actions.append(replay);
        item.append(actions);
      }else if(replayAvailability.kind==='short-history'||replayAvailability.kind==='no-later-bar'){
        const reason=document.createElement('p');
        reason.className='journal-replay-limit';
        reason.textContent=replayAvailability.kind==='short-history'?
          phrase('Replay needs at least 12 candles up to the saved point. Load an older matching range.',
            'Tekrar için kayıt noktasına kadar en az 12 mum gerekiyor. Aynı kaynaktan daha eski bir aralık yükle.'):
          phrase('There are no later closed candles to replay yet.','İleri oynatılabilecek sonraki kapanmış mum henüz yok.');
        item.append(reason);
      }
    }
    return item;
  });
  list.replaceChildren(...nodes);
  settleJournalArchiveActions(list,focused);
  if(replayFocusKey&&!focused.isConnected)(nextReplayFocus??controls?.filterHeading)?.focus({preventScroll:true});
  byId('journal-export').disabled = !journal.length && !paper.length;
  renderPaperJournal(preferredSymbol, preferredInterval, paper);
}

let journalArchiveRequest = 0;
let journalArchiveCancel = null;
let journalArchiveButton=null;
const journalArchiveActions=new Map();
function cancelJournalArchiveRequest(){
  ++journalArchiveRequest;
  journalArchiveCancel?.();
  journalArchiveCancel=null;
  journalArchiveButton=null;
}

function settleJournalArchiveActions(list,focused) {
  // A filter can remove the row while IndexedDB is resolving. A hidden
  // record must not reopen the chart or keep detached status elements.
  if(journalArchiveButton&&!list.contains(journalArchiveButton))cancelJournalArchiveRequest();
  for(const [id,action] of journalArchiveActions){
    if(!list.contains(action.button))journalArchiveActions.delete(id);
    else if(action.button===focused&&!focused.disabled&&document.activeElement!==focused)
      focused.focus({preventScroll:true});
  }
}

function journalArchiveAction(record) {
  let action=journalArchiveActions.get(record.id);
  if(!action||action.record!==record){
    const button=document.createElement('button'),feedback=document.createElement('small');
    button.type='button';
    feedback.setAttribute('role','status');
    button.addEventListener('click',()=>openJournalMatchedArchive(record,button,feedback));
    action={record,button,feedback};
    journalArchiveActions.set(record.id,action);
  }
  action.button.textContent=phrase('Open candidate archive candles','Aday arşiv mumlarını aç');
  return [action.button,action.feedback];
}

async function openJournalMatchedArchive(record, button, feedback) {
  const image = record.image;
  const interval = (record.interval || '').replace(/m$/, '');
  const instrument = instrumentsByName.get(record.symbol);
  if (!instrument) return;
  cancelJournalArchiveRequest();
  const controller=new AbortController();
  const token=journalArchiveRequest, revision=request, previousUpload=chartUpload, previousImage=screenshotUpload;
  const isCurrent=()=>token===journalArchiveRequest&&revision===request&&previousUpload===chartUpload&&
    previousImage===screenshotUpload&&button.isConnected!==false&&drawer.open&&activeDrawer==='journal'&&byId('journal').open;
  const say=(en,tr)=>{feedback.textContent=phrase(en,tr);};
  journalArchiveButton=button;
  button.disabled=true;
  say('Checking the saved candle window…','Kayıtlı mum penceresi kontrol ediliyor…');
  journalArchiveCancel=()=>{controller.abort();button.disabled=false;feedback.textContent='';};
  try {
    const key = brokerArchiveKey(record.symbol, interval, image.broker);
    const candles = archives.get(key)?.series || await withinRequestBudget([controller.signal],12000,()=>loadArchive(key));
    if(!isCurrent())return;
    const match=journalArchiveReplay(image,candles,interval);
    if(!match||![...byId('lens').options].some(option=>option.value===interval)){
      say('The saved candle window no longer matches. Import the same symbol, interval and broker archive.',
        'Kayıtlı mum penceresi artık uyuşmuyor. Aynı sembol, zaman dilimi ve aracı kurum arşivini yükle.');
      return;
    }
    groupIndex=instrument.group;
    symbolIndex=instrument.symbol;
    byId('lens').value=interval;
    byId('broker-archive-name').value=image.broker;
    showBrokerChart(match.series,image.broker,interval,match.cursor);
    refreshLabels();
    focusArchiveChart();
  } catch(error) {
    if(isCurrent()){
      if(error?.name==='TimeoutError')say('The archive took too long. Try opening this record again.',
        'Arşiv zamanında yanıt vermedi. Bu kaydı yeniden açmayı dene.');
      else say('The local archive could not be opened.','Yerel arşiv açılamadı.');
    }
  } finally {
    if(token===journalArchiveRequest){
      journalArchiveCancel=null;
      journalArchiveButton=null;
      button.disabled=false;
      if(!isCurrent())feedback.textContent='';
    }
  }
}

function journalOutcomeAfterReplay(entry,outcome){
  if(!outcome||view!=='bars'||replayEnd===null||entry.symbol!==currentSymbol()[0])return false;
  const cutoff=bars[visibleCandleEnd()-1]?.[0];
  return !Number.isFinite(cutoff)||!Number.isFinite(outcome.outcomeTime)||outcome.outcomeTime>cutoff;
}

function appendJournalImageLinks(item, reading, scenarioIndex, paperIndex) {
  const scenarios = linkedJournalRecords(reading, scenarioIndex);
  const paper = linkedJournalRecords(reading, paperIndex);
  const box = document.createElement('div');
  box.className = 'journal-evidence-chain';
  const summary = document.createElement('p');
  summary.textContent = phrase('Linked by matching broker, symbol, timeframe and candle prices. The image match is still only likely.',
    'Aracı kurum, sembol, zaman dilimi ve mum fiyatları tutarlı olan kayıtlar bağlandı. Görsel eşleşmesi hâlâ olasıdır.');
  box.append(summary);
  for (const scenario of scenarios.slice(0, 6)) {
    const note = document.createElement('p');
    const outcome = recordedJournalOutcome(scenario);
    const canShow=outcome&&!journalOutcomeAfterReplay(scenario,outcome);
    note.textContent = [phrase('Saved scenario', 'Kayıtlı senaryo'), timeLabel(scenario.time), setupName(scenario.mode),
      canShow ? phrase(...trackingNames[outcome.status]) : ''].filter(Boolean).join(' · ');
    box.append(note);
  }
  for (const decision of paper.slice(0, 6)) {
    const note = document.createElement('p');
    const matchingScenario = scenarios.some(scenario => equivalentJournalScenario(scenario, decision));
    const result = savedPaperOutcome(decision,{includeFuture:true});
    const status = decision.decision === 'skip' ? phrase('Skipped', 'Pas geçildi') :
      journalOutcomeAfterReplay(decision,result)?phrase('Outcome after replay cursor','Sonuç tekrar imlecinden sonra'):
      result?phrase(...paperLabels[result.status]):phrase('Outcome not saved', 'Sonuç kayıtlı değil');
    note.textContent = [matchingScenario ? phrase('Paper decision for saved scenario', 'Kayıtlı senaryonun deneme kararı') :
      phrase('Paper decision at same candle', 'Aynı mumdaki deneme kararı'), timeLabel(decision.time), status].join(' · ');
    box.append(note);
  }
  if (!scenarios.length && !paper.length) {
    const next = document.createElement('p');
    next.textContent = phrase('No saved scenario or paper decision on these matched candles yet.',
      'Bu eşleşen mumlarda henüz kayıtlı senaryo veya deneme kararı yok.');
    box.append(next);
  }
  box.append(...journalArchiveAction(reading));
  item.append(box);
}

function renderPaperJournal(symbol, interval, paper) {
  if (!journalControls) return;
  const { paperSection, paperTitle, paperNote, paperList } = journalControls;
  const records = paper.filter(entry => (!symbol || symbol === entry.symbol) && (!interval || interval === entry.interval + 'm'));
  paperSection.hidden = !records.length;
  if (paperSection.hidden) return;
  paperTitle.textContent = phrase('Paper replay decisions', 'Deneme tekrarındaki kararlar');
  paperNote.textContent = phrase('Simulated decisions and outcomes are local and included in the JSON backup. No orders were placed.',
    'Deneme kararları ve sonuçları yereldir ve JSON yedeğine dahildir. Emir gönderilmedi.');
  paperList.replaceChildren(...records.map(entry => {
    const item = document.createElement('li');
    const info = document.createElement('strong');
    info.textContent = [entry.symbol, entry.interval ? entry.interval + 'm' : '',
      entry.decision === 'accept' ? phrase('Accepted', 'Alındı') : phrase('Skipped', 'Pas geçildi')].filter(Boolean).join(' · ');
    const detail = document.createElement('p');
    detail.textContent = [timeLabel(entry.time), entry.broker || entry.source, entry.ruleVersion,
      typeof entry.note === 'string' ? entry.note : ''].filter(Boolean).join(' · ');
    item.append(info, detail);
    const result = savedPaperOutcome(entry,{includeFuture:true});
    if (result) {
      const status = document.createElement('p');
      status.textContent = journalOutcomeAfterReplay(entry,result)?
        phrase('Outcome after replay cursor','Sonuç tekrar imlecinden sonra'):
        phrase(...paperLabels[result.status])+' · '+timeLabel(result.outcomeTime);
      item.append(status);
    }
    return item;
  }));
}

byId('journal-symbol-only').addEventListener('change', event => {
  if (journalControls?.symbol) journalControls.symbol.value = event.currentTarget.checked ? currentJournalSymbol : '';
  renderJournal();
});

function saveScenario(note) {
  if (!analysis || view !== 'bars' || !bars.length) return null;
  const data=bars.slice(0,Math.max(0,visibleCandleEnd()));
  const last = data.at(-1);
  if(!last)return null;
  const previous = data.slice(-12);
  const intervals = previous.slice(1).map((bar, index) => bar[0] - previous[index][0]).sort((first, second) => first - second);
  const cadence = source === 'CSV' && intervals.length ? intervals[Math.floor(intervals.length / 2)] : Number(loadedInterval) * 60;
  const decisionInput=chartDecisionInput();
  const evidence=describeChartDecision(replayEnd!==null?{...decisionInput,readiness:'replay'}:
    chartOffset?{...decisionInput,readiness:'history'}:decisionInput);
  const decisionContext=evidence?{data:evidence.data,entry:evidence.entry,savedAt:Math.floor(decisionInput.now)}:null;
  const snapshot = {
    id: crypto.randomUUID(),
    symbol: currentSymbol()[0],
    interval: loadedInterval ? loadedInterval + 'm' : '',
    time: last[0],
    anchor: last.slice(1),
    cadence,
    source,
    ...(source === 'CSV' && chartBroker ? { broker: chartBroker } : {}),
    horizon: historicalSettings().horizon,
    ruleVersion: scenarioRuleVersion,
    mode: analysis.mode,
    // A live draft note is not an executed position, even if chart levels exist.
    side: 0,
    levels: [],
    ...(decisionContext?{decisionContext}:{}),
    note: note.trim(),
  };
  try {
    if (journal.length >= maxJournalEntries) {
      byId('journal-status').textContent = phrase('This journal is full. Existing entries were kept.', 'Günlük dolu. Mevcut kayıtlar korundu.');
      byId('journal').open = true;
      return null;
    }
    persistJournal([snapshot, ...journal]);
    byId('journal-status').textContent = phrase('Scenario saved in this browser.', 'Senaryo bu tarayıcıya kaydedildi.');
    renderJournal();
    return snapshot;
  } catch(error) {
    byId('journal-status').textContent = error.message==='journal-changed' ? phrase(...journalChangedMessage) :
      phrase('Browser storage is unavailable.', 'Tarayıcı depolamasına erişilemiyor.');
    byId('journal').open = true;
    return null;
  }
}

byId('journal-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const note = byId('journal-note');
  if (saveScenario(note.value)) note.value = '';
});
byId('track-setup').addEventListener('click',inspectCurrentScenario);
byId('tracked-clear').addEventListener('click', () => {
  activeTrackId = '';
  resetTrace();
  render();
});
byId('journal').addEventListener('toggle', () => {
  if (byId('journal').open) renderJournal();
  else cancelJournalArchiveRequest();
});

function downloadLocalJournal(){
  try{
    ensureCurrentJournal();
    const paper=readPaperDecisions(localStorage);
    const backup=makeJournalBackup(journal,allJournalOutcomes(),new Date().toISOString(),paper,journalPaperOutcomes);
    if(!backup.entries.length&&!backup.paper.length)return {kind:'empty'};
    const json=JSON.stringify(backup);
    const blob=new Blob([json],{type:'application/json'});
    if(blob.size>maxJournalBytes)return {kind:'size'};
    // Refuse a malformed backup before handing a file to the browser.
    parseJournalBackup(json);
    const url=URL.createObjectURL(blob);
    const anchor=document.createElement('a');
    anchor.href=url;anchor.download='adam-milky-way-journal.json';
    try{anchor.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}
    journalControls?.safety?.recordDownload('journal');
    return {kind:'download',entries:backup.entries.length,paper:backup.paper.length};
  }catch(error){return {kind:error?.message==='journal-changed'?'changed':'unavailable'};}
}
function journalDownloadMessage(result){
  switch(result.kind){
    case 'download':return ['JSON backup download requested. Keep the file for restoration.',
      'JSON yedeği indirmeye gönderildi. Geri yüklemek için dosyayı sakla.'];
    case 'empty':return ['There are no local journal records to back up.','Yedeklenecek yerel günlük kaydı yok.'];
    case 'size':return ['The journal is larger than the supported 2 MB backup size.',
      'Günlük desteklenen 2 MB yedek sınırını aşıyor.'];
    case 'changed':return journalExportChanged;
    default:return journalExportUnavailable;
  }
}
byId('journal-export').addEventListener('click',()=>setJournalBackupStatus(journalDownloadMessage(downloadLocalJournal())));

function runAdamJournalAccess(request){
  const say=(en,tr)=>replyAdam(phrase(en,tr));
  if(request.kind==='clarify'){
    say('This backup includes all local journal symbols and paper decisions. To download it, type “Back up the entire local journal”.',
      'Bu yedek tüm sembollerin yerel günlük kayıtlarını ve deneme kararlarını içerir. İndirmek için “Tüm yerel günlüğü yedekle” yaz.');return;
  }
  if(request.kind==='backup'){
    const result=downloadLocalJournal(),message=journalDownloadMessage(result);
    const total=result.kind==='download'?phrase(' Local scenarios: ',' Yerel senaryo: ')+result.entries+
      phrase(' · Paper decisions: ',' · Deneme kararı: ')+result.paper+'.':'';
    replyAdam(phrase(...message)+total);return;
  }
  if(request.kind==='limit'){
    say('Ask for 1–20 journal records.','1–20 arasında günlük kaydı iste.');return;
  }
  if(view!=='bars'||!currentSymbol()[0]){
    say('Open a symbol chart first.','Önce bir sembol grafiği aç.');return;
  }
  let result;
  const symbol=currentSymbol()[0];
  try{
    ensureCurrentJournal();
    result=adamJournalRows(journal,readPaperDecisions(localStorage),symbol,request.limit);
  }catch(error){
    if(error?.message==='journal-changed'){
      say('The journal changed in another tab. Refresh to see the latest entries.',
        'Günlük başka bir sekmede değişti. Son kayıtları görmek için sayfayı yenile.');return;
    }
  }
  if(!result){
    say('The local journal could not be verified.','Yerel günlük doğrulanamadı.');return;
  }
  if(!result.total){
    replyAdam(symbol+' · '+phrase('No local journal records.','Yerel günlük kaydı yok.'));return;
  }
  const label=row=>row.kind==='image'?phrase('Screenshot reading','Görsel okuması'):
    row.kind==='paper'?phrase('Paper decision','Deneme kararı')+' · '+
      (row.decision==='accept'?phrase('accepted','kabul'):phrase('skipped','pas')):
    phrase('Scenario','Senaryo')+' · '+(row.side===1?phrase('up','yukarı'):row.side===-1?phrase('down','aşağı'):phrase('wait','bekle'));
  const rows=result.rows.map(row=>[timeLabel(row.time),row.interval?.replace(/m$/,phrase(' min',' dk')),
    label(row),row.mode?setupName(row.mode):null].filter(Boolean).join(' · '));
  replyAdam([symbol+' · '+phrase('Local journal','Yerel günlük')+' ('+result.rows.length+'/'+result.total+')',
    ...rows].join('\n'));
}

const restoreTimeoutMessage=['Reading the backup took too long. Nothing was restored. Try opening it again.',
  'Yedek zamanında okunamadı. Hiçbir kayıt geri yüklenmedi. Dosyayı yeniden açmayı dene.'];
function journalRestoreError(error) {
  if(error==='journal-changed')return journalChangedMessage;
  if (error === 'size') return ['Choose a JSON backup under 2 MB.', '2 MB altında bir JSON yedeği seç.'];
  if (error === 'capacity') return ['The restored journal would be too large. Nothing was changed.',
    'Geri yüklenen günlük sınırı aşacaktı. Hiçbir kayıt değiştirilmedi.'];
  if (error.startsWith('entry:')) {
    const index = error.split(':')[1];
    return ['Invalid journal entry at row ' + index + '. Nothing was changed.',
      index + '. günlük kaydı geçersiz. Hiçbir kayıt değiştirilmedi.'];
  }
  if (error === 'paper-capacity') return ['The restored paper journal would exceed its capacity. Nothing was changed.',
    'Deneme günlüğü geri yükleme sınırını aşardı. Hiçbir kayıt değiştirilmedi.'];
  if (error.startsWith('paper:')) return ['Invalid paper record at row ' + error.split(':')[1] + '. Nothing was changed.',
    error.split(':')[1] + '. deneme kaydı geçersiz. Hiçbir kayıt değiştirilmedi.'];
  if (['format', 'json', 'paper'].includes(error)) return ['This is not a supported ADAM journal backup. Nothing was changed.',
    'Bu dosya desteklenen bir ADAM günlük yedeği değil. Hiçbir kayıt değiştirilmedi.'];
  return ['The backup could not be restored. Existing entries were kept.',
    'Yedek geri yüklenemedi. Mevcut kayıtlar korundu.'];
}

function saveImageJournalReading() {
  if (view !== 'image' || uploadState || scanPending || scanError || !imageCandles.some(Boolean)) return;
  const scale = effectivePriceScale();
  const symbol = byId('image-match-symbol').value || screenshotMarket?.instrument?.name ||
    phrase('Unknown symbol', 'Bilinmeyen sembol');
  const minutes = byId('image-match-interval').value || screenshotMarket?.minutes;
  const matched = imageMatch?.state === 'match';
  // Screenshot evidence does not prove a live confirmed entry.
  const levels=[];
  const entry = validateJournalEntry({
    id: crypto.randomUUID(), symbol, interval: minutes ? minutes + 'm' : '', time: Math.floor(Date.now() / 1000),
    source: 'Screenshot', origin: 'image', side: 0, levels,
    note: matched ? (imageMatch.contextCheck==='consistent' ?
      phrase('Earlier candles also agree. The screenshot date is still not verified.','Önceki mumlar da tutarlı. Görselin tarihi yine de doğrulanmadı.') :
      phrase('Only one candle window was checked. No date confirmed.','Yalnızca tek mum penceresi denendi. Tarih doğrulanmadı.')) :
      imageMatch?.state==='context-conflict' ? phrase('Previous candles conflicted; no date selected.','Önceki mumlar uyuşmadı, tarih seçilmedi.') : '',
    image: { bodies: imageCandles.filter(Boolean).length,
      axis: scale ? (scale === automaticAxis ? 'auto' : 'manual') : 'missing',
      match: imageMatch?.state, source: matched ? imageMatch.label : '',
      provenance: matched ? imageMatch.provenance : '', broker: matched && imageMatch.provenance === 'same-source' ?
        byId('broker-image-name').value : '',
      contextCheck: matched && imageMatch.contextCheck === 'consistent' ? 'consistent' : '',
      candles: matched && imageMatch.provenance === 'same-source' && imageMatch.contextCheck === 'consistent' ? imageMatch.candles : [],
      start: matched ? imageMatch.start : null, end: matched ? imageMatch.end : null },
  });
  if (!entry) return;
  try {
    if (journal.length >= maxJournalEntries) throw new Error('capacity');
    persistJournal([entry, ...journal]);
    setJournalBackupStatus(['Reading saved to this browser. The image file was not saved.',
      'Okuma bu tarayıcıya kaydedildi. Görsel dosyası kaydedilmedi.']);
    openChartDrawer(byId('journal').closest('[data-drawer-panel]')?.dataset.drawerPanel || 'journal');
    byId('journal').open = true;
    renderJournal();
  } catch(error) {
    setJournalBackupStatus(error.message==='journal-changed'?journalChangedMessage:['The reading could not be saved. Existing entries were kept.', 
      'Görsel okuması kaydedilemedi. Mevcut kayıtlar korundu.']);
    openChartDrawer(byId('journal').closest('[data-drawer-panel]')?.dataset.drawerPanel || 'journal');
    byId('journal').open = true;
  }
}

function prepareJournalRestore(incoming) {
  ensureCurrentJournal();
  const currentPaper = readPaperDecisions(localStorage);
  const merged = mergeJournalBackup(journal, allJournalOutcomes(), incoming);
  const paper = mergePaperBackup(currentPaper, journalPaperOutcomes, incoming.paper, incoming.paperResults);
  const backedUpIds = new Set(backedUpPaperDecisions.map(entry => entry.id));
  const nativeIds = new Set(currentPaper.filter(entry => !backedUpIds.has(entry.id)).map(entry => entry.id));
  return { merged, paper, nativeIds };
}

function applyJournalRestore({ merged, paper, nativeIds }) {
  if (merged.added || merged.restoredResults || paper.added || paper.restoredResults) {
    persistJournal(merged.entries, merged.results, paper.paper.filter(entry => !nativeIds.has(entry.id)), paper.results);
  }
}

function restoreWorkspacePreferences(preferences) {
  const summary={applied:0,kept:0,failed:0};
  if(!preferences)return summary;
  try{
    const keys={favorites:watchKey,language:'adam-language',chartDisplay:chartDisplayKey,reviewSettings:reviewSettingsKey};
    const raw=Object.fromEntries(Object.entries(keys).map(([name,key])=>[name,localStorage.getItem(key)]));
    let favorites=null;
    try {
      const list=JSON.parse(raw.favorites);
      if(Array.isArray(list)&&list.every(knownWorkspaceSymbol))favorites=list;
    } catch {}
    const {patch,skipped}=planWorkspacePreferencesRestore(preferences,{
      favorites,hasFavorites:raw.favorites!==null,hasLanguage:raw.language!==null,hasChartDisplay:raw.chartDisplay!==null,hasReviewSettings:raw.reviewSettings!==null,
    },knownWorkspaceSymbol);
    summary.kept=skipped.length;
    for(const [name,value] of Object.entries(patch)){
      try {
        if(localStorage.getItem(keys[name])!==raw[name]){summary.kept++;continue;}
        localStorage.setItem(keys[name],name==='language'?value:JSON.stringify(value));
        summary.applied++;
        if(name==='favorites')watchlist=value;
        if(name==='language')language=value==='tr'?1:0;
        if(name==='chartDisplay'){chartHeight=value.height;wideChart=value.wide;}
        if(name==='reviewSettings')applyReviewPreferences(value);
      } catch {summary.failed++;}
    }
    if(summary.applied){refreshLabels();renderChartDisplay();}
  } catch {summary.failed++;}
  return summary;
}

function startJournalRestore() {
  return beginJournalRestore(drawer, () => activeDrawer==='journal', {leaveEvent:'journal-preview-leave'});
}

function installWorkspaceBackup(controls) {
  const workspaceExport = Object.assign(document.createElement('button'), { type:'button' });
  const workspaceImport = Object.assign(document.createElement('button'), { type:'button' });
  const picker = Object.assign(document.createElement('input'), { type:'file', accept:'.json,application/json', hidden:true });
  workspaceExport.addEventListener('click', async () => {
    if(workspaceExport.disabled)return;
    workspaceExport.disabled = true;
    const scope=startJournalRestore();
    const progress=['Preparing the workspace backup…','Çalışma alanı yedeği hazırlanıyor…'];
    setJournalBackupStatus(progress);
    try {
      const stored = await readRestorePreview(scope,()=>listArchiveEntries().catch(error=>{
        if(error.message==='archives-size')throw error;
        return null;
      }));
      if(!scope.current())return;
      const {files,partial}=collectBackupArchives(stored,archives);
      ensureCurrentJournal();
      const backup = makeWorkspaceBackup(makeJournalBackup(journal, allJournalOutcomes(), new Date().toISOString(),
        readPaperDecisions(localStorage), journalPaperOutcomes), files, undefined,
        {favorites:watchlist,language:language?'tr':'en',chartDisplay:{height:chartHeight,wide:wideChart},reviewSettings:readReviewSettings(localStorage)},tradeDesk.watchSnapshot());
      const blob = new Blob([JSON.stringify(backup)], { type:'application/json' });
      if (blob.size > maxWorkspaceBackupBytes) throw new Error('size');
      const download = document.createElement('a');
      const url = URL.createObjectURL(blob);
      download.href = url;
      download.download = 'adam-milky-way-workspace.json';
      download.click();
      journalControls?.safety?.recordDownload(partial?'workspace-partial':'workspace');
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setJournalBackupStatus(partial ?
        ['Partial backup: journal, watched scenarios and any session archives included. Browser archives could not be read.',
          'Kısmi yedek: Günlük, takiptekiler ve varsa oturum arşivleri dahil. Tarayıcıdaki arşivler okunamadı.'] :
        ['Workspace backup prepared locally.', 'Çalışma alanı yedeği bu cihazda hazırlandı.']);
    } catch (error) {
      if(!scope.current())return;
      setJournalBackupStatus(error?.name==='TimeoutError'?
        ['Reading the archives timed out. No backup was downloaded. Try again.',
          'Arşivler zamanında okunamadı. Yedek indirilmedi. Tekrar dene.']:
        error.message==='journal-changed'?journalExportChanged:
        error.message==='journal-unavailable'?journalExportUnavailable:
        error.message==='archive-phase-conflict'?
          ['The session and saved archive use different candle boundaries. Existing records were kept.',
            'Oturum arşiviyle kayıtlı arşivin mum başlangıç saatleri farklı. Mevcut kayıtlar korundu.']:
        error.message==='archive-backup-conflict'?
          ['The session and saved archive disagree on a candle. No backup was created; existing records were kept.',
            'Oturum arşiviyle kayıtlı arşiv aynı mumda uyuşmuyor. Yedek oluşturulmadı; mevcut kayıtlar korundu.']:
        ['size','archives-size'].includes(error.message)?
          ['The workspace exceeds the backup limit. No backup was created.', 'Çalışma alanı toplu yedek sınırını aşıyor. Yedek dosyası oluşturulmadı.']:
          ['The workspace could not be exported. Existing records were kept.', 'Çalışma alanı dışa aktarılamadı. Mevcut kayıtlar korundu.']);
    } finally {
      scope.dispose();workspaceExport.disabled=false;returnRestoreFocus(document,scope,workspaceExport);
      if(journalBackupStatus===progress)setJournalBackupStatus(null);
    }
  });
  workspaceImport.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    workspaceImport.disabled = true;
    const restore=startJournalRestore();
    let confirmed=false,archiveDone = false;
    try {
      if (file.size > maxWorkspaceBackupBytes) throw new Error('size');
      const {journalBackup:incoming,archives:fileEntries,preferences:filePreferences,tradeWatch:fileWatch}=parseWorkspaceBackup(await readRestorePreview(restore,()=>file.text()));
      if(!restore.current())return;
      const sessionOverlap=()=>fileEntries.some(({key})=>archives.get(key)?.memoryOnly&&archives.get(key)?.series?.length);
      let phaseConflict=false;
      const archiveCheck=sessionOverlap()?null:await readRestorePreview(restore,()=>
        previewArchiveRestore(fileEntries).catch(error=>{
          phaseConflict=error.message==='archive-phase-conflict';return null;
        }));
      if(!restore.current())return;
      let journalCheck;
      try{journalCheck=prepareJournalRestore(incoming);}catch{journalCheck=null;}
      const groups=[];
      if(fileEntries.length)groups.push({key:'archives',disabled:!archiveCheck,label:archiveCheck?
        phrase('Archives','Arşivler')+': '+archiveCheck.added+phrase(' new candles · ',' yeni mum · ')+archiveCheck.conflicts+phrase(' conflicts kept',' çakışma korunacak'):
        phaseConflict?phrase('Archives unavailable: existing candles use different start times.','Arşivler yüklenemiyor: mevcut mumların başlangıç saatleri farklı.'):
          phrase('Archives unavailable: browser storage or a session archive conflict.','Arşivler yüklenemiyor: tarayıcı deposu veya oturum arşivi çakışması.')});
      groups.push({key:'journal',disabled:!journalCheck,label:journalCheck?
        phrase('Journal','Günlük')+': '+journalCheck.merged.added+phrase(' records · ',' kayıt · ')+journalCheck.paper.added+
        phrase(' practice decisions · ',' deneme kararı · ')+(journalCheck.merged.conflicts+journalCheck.paper.conflicts)+phrase(' conflicts kept',' çakışma korunacak'):
        phrase('Journal unavailable: reload after changes in another tab.','Günlük hazır değil: başka sekmedeki değişiklikler için sayfayı yenile.')});
      if(fileWatch?.length)groups.push({key:'watch',label:phrase('Watched scenarios: ','Takiptekiler: ')+fileWatch.length});
      if(filePreferences)groups.push({key:'preferences',label:phrase('Preferences (existing settings kept)','Ayarlar (mevcut tercihler korunur)')});
      const scope=await chooseRestoreScope(document,groups,phrase,{signal:restore.signal});
      if(!scope||!restore.current())return;
      confirmed=true;restore.dispose();
      const entries=scope.has('archives')?fileEntries:[];
      if(entries.length&&sessionOverlap())throw new Error('workspace-session-archive');
      if(scope.has('journal'))prepareJournalRestore(incoming);
      const archive=await restoreArchiveEntries(entries,entries.length?archiveCheck:undefined);
      archiveDone=entries.length>0;
      if(archiveDone){
        for(const {key} of entries)if(!archives.get(key)?.memoryOnly)archives.delete(key);
        contextSeries.clear();
        clearImageMatch();clearHistory();restoreArchive(archiveKey());
      }
      const plan=scope.has('journal')?prepareJournalRestore(incoming):
        {merged:{added:0,conflicts:0},paper:{added:0,conflicts:0}};
      if(scope.has('journal'))applyJournalRestore(plan);
      const conflicts=plan.merged.conflicts+plan.paper.conflicts+archive.conflicts;
      const preferences=scope.has('preferences')?filePreferences:null;
      const tradeWatch=scope.has('watch')?fileWatch:null;
      const settings=restoreWorkspacePreferences(preferences);
      const enSettings=preferences?' Preferences: '+settings.applied+' applied, '+settings.kept+' kept, '+settings.failed+' failed.':'';
      const trSettings=preferences?' Ayarlar: '+settings.applied+' uygulandı, '+settings.kept+' korundu, '+settings.failed+' kaydedilemedi.':'';
      const watch=tradeWatch?tradeDesk.restoreWatch(tradeWatch.filter(row=>instrumentsByName.has(row.plan.symbol))):null;
      const missing=watch?tradeWatch.length-watch.added-watch.kept-watch.full-watch.session:0;
      const enWatch=watch?' Watching: '+watch.added+' added, '+watch.kept+' kept, '+watch.full+' skipped (list full), '+missing+' unknown markets, '+watch.session+' session only.':'';
      const trWatch=watch?' Takiptekiler: '+watch.added+' eklendi, '+watch.kept+' korundu, '+watch.full+' atlandı (liste dolu), '+missing+' bilinmeyen piyasa, '+watch.session+' yalnız bu oturumda.':'';
      setJournalBackupStatus([
        archive.added + ' candles, ' + plan.merged.added + ' journal entries and ' + plan.paper.added + ' paper decisions added; ' + conflicts + ' conflicts kept as-is.' + enSettings + enWatch,
        archive.added + ' mum, ' + plan.merged.added + ' günlük kaydı ve ' + plan.paper.added + ' deneme kararı eklendi; ' + conflicts + ' çakışmada mevcut kayıt korundu.' + trSettings + trWatch,
      ]);
      renderJournal();
    } catch(error) {
      if(!confirmed&&!restore.current())return;
      setJournalBackupStatus(!confirmed&&error?.name==='TimeoutError'?restoreTimeoutMessage:error.message==='archive-row'&&error.reason==='full-second' ?
        ['Archive '+error.archiveNumber+', candle '+error.rowNumber+' has a fractional timestamp. Use whole Unix seconds. Nothing was restored.',
          'Arşiv '+error.archiveNumber+', mum '+error.rowNumber+' zamanı kesirli saniye içeriyor. Tam Unix saniyesi kullan. Hiçbir kayıt geri yüklenmedi.'] :
        error.message==='archive-row'&&error.reason==='interval-grid'?
        ['Archive '+error.archiveNumber+', candle '+error.rowNumber+' does not match the timeframe boundaries. Nothing was restored.',
          'Arşiv '+error.archiveNumber+', mum '+error.rowNumber+' zaman diliminin başlangıç saatlerine uymuyor. Hiçbir kayıt geri yüklenmedi.']:
        error.message==='archive-preview-changed'?
        ['The destination archives changed the previewed result. Nothing was restored. Open the backup again to review the new totals.',
          'Hedef arşivler değiştiği için önizleme artık geçerli değil. Hiçbir kayıt geri yüklenmedi. Yeni sayıları görmek için yedeği yeniden aç.']:
        error.message==='archive-phase-conflict'?
        ['Nothing was restored. The backup and existing archive use different candle boundaries.',
          'Hiçbir kayıt geri yüklenmedi. Yedekle mevcut arşivin mum başlangıç saatleri farklı.']:
        error.message==='workspace-session-archive' ?
        ['Nothing was restored. This backup overlaps a session-only archive. Download a workspace backup to keep that session data, then restore the files separately.',
          'Hiçbir kayıt geri yüklenmedi. Bu yedek yalnızca oturumda duran bir arşivle örtüşüyor. Oturum verisini saklamak için çalışma alanı yedeğini indir, ardından dosyaları ayrı ayrı geri yükle.'] :
        error.message==='journal-changed' ? (archiveDone ? ['Archives were restored. The journal changed in another tab. Reload before restoring the journal.',
          'Arşivler geri yüklendi. Günlük başka sekmede değişti. Sayfayı yenileyip aynı yedeği yeniden açabilirsin; yüklenen mumlar tekrar eklenmez.'] : journalChangedMessage) : archiveDone ?
        ['Archives were restored, but the journal could not be saved. Retry after checking browser storage; existing records are kept.', 'Arşivler geri yüklendi ama günlük kaydedilemedi. Tarayıcı depolamasını kontrol edip tekrar dene; mevcut kayıtlar korunur.'] :
        ['The workspace backup could not be restored. Existing records were kept.', 'Çalışma alanı yedeği geri yüklenemedi. Mevcut kayıtlar korundu.']);
    } finally { restore.dispose();workspaceImport.disabled = false;returnRestoreFocus(document,restore,workspaceImport); }
  });
  controls.append(workspaceExport, workspaceImport, picker);
  return { workspaceExport, workspaceImport };
}

function installJournalControls() {
  const list = byId('journal-list');
  const root = document.createElement('details');
  root.className = 'journal-backup-tools focus-disclosure';
  const heading = document.createElement('summary');
  const filterPanel = document.createElement('details');
  filterPanel.className = 'focus-disclosure journal-filter-disclosure';
  const filterHeading = document.createElement('summary');
  const filterControls = document.createElement('div');
  filterControls.className = 'journal-backup-controls';
  filterPanel.append(filterHeading, filterControls);
  const controls = document.createElement('div');
  controls.className = 'journal-backup-controls';
  const createFilter = (symbolFilter = false) => {
    const label = document.createElement('label');
    const name = document.createElement('span');
    const select = document.createElement('select');
    label.append(name, select);
    filterControls.append(label);
    select.addEventListener('change', () => {
      if (symbolFilter) byId('journal-symbol-only').checked = select.value === currentJournalSymbol;
      renderJournal();
    });
    return [name, select];
  };
  const [symbolLabel, symbol] = createFilter(true);
  const [intervalLabel, interval] = createFilter();
  const clearFilters=Object.assign(document.createElement('button'),{type:'button',hidden:true});
  byId('journal-count').after(clearFilters);
  clearFilters.addEventListener('click',()=>{
    byId('journal-symbol-only').checked=false;
    symbol.value=interval.value='';
    renderJournal();
    filterPanel.open=true;
    symbol.focus();
  });
  const importButton = document.createElement('button');
  importButton.type = 'button';
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.hidden = true;
  importButton.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    importButton.disabled = true;
    const restore=startJournalRestore();
    try {
      if (file.size > maxJournalBytes) throw new Error('size');
      const incoming = parseJournalBackup(await readRestorePreview(restore,()=>file.text()));
      if(!restore.current())return;
      const plan = prepareJournalRestore(incoming);
      const { merged, paper } = plan;
      applyJournalRestore(plan);
      const conflicts = merged.conflicts + paper.conflicts;
      const outcomes = merged.restoredResults + paper.restoredResults;
      setJournalBackupStatus([
        merged.added + ' journal entries, ' + paper.added + ' paper decisions, ' + outcomes + ' outcomes restored; ' + conflicts + ' conflicts skipped.',
        merged.added + ' günlük kaydı, ' + paper.added + ' deneme kararı, ' + outcomes + ' sonuç geri yüklendi; ' + conflicts + ' çakışma atlandı.',
      ]);
      renderJournal();
    } catch (error) {
      if(restore.current())setJournalBackupStatus(error?.name==='TimeoutError'?restoreTimeoutMessage:journalRestoreError(error?.message || 'storage'));
    } finally { restore.dispose();importButton.disabled = false;returnRestoreFocus(document,restore,importButton); }
  });
  controls.append(importButton, picker);
  const workspaceControls = document.createElement('div');
  workspaceControls.className = 'journal-backup-controls';
  const workspaceBackupControls = installWorkspaceBackup(workspaceControls);
  const journalTitle = document.createElement('h3');
  const workspaceTitle = document.createElement('h3');
  const journalNote = document.createElement('p');
  const workspaceNote = document.createElement('p');
  workspaceNote.id='workspace-backup-scope';
  workspaceBackupControls.workspaceExport.setAttribute('aria-describedby',workspaceNote.id);
  workspaceBackupControls.workspaceImport.setAttribute('aria-describedby',workspaceNote.id);
  const transferNote = document.createElement('p');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const journalExport = byId('journal-export');
  controls.prepend(journalExport);
  root.append(heading, transferNote, journalTitle, journalNote, controls, workspaceTitle, workspaceNote, workspaceControls, status);
  const backupUI = { heading, journalTitle, workspaceTitle, journalNote, workspaceNote, transferNote,
    journalExport, journalImport:importButton, ...workspaceBackupControls };
  const notePanel = document.createElement('details');
  notePanel.className = 'focus-disclosure';
  const noteHeading = document.createElement('summary');
  const noteForm = byId('journal-form');
  noteForm.before(notePanel);
  notePanel.append(noteHeading, noteForm, byId('journal-status'));
  list.before(root, filterPanel);
  const imageButton = document.createElement('button');
  imageButton.type = 'button';
  imageButton.className = 'journal-save-image';
  imageButton.hidden = true;
  imageButton.addEventListener('click', saveImageJournalReading);
  document.querySelector('.scan-review-more-actions')?.append(imageButton);
  const paperSection = document.createElement('details');
  const paperHeading = document.createElement('summary');
  const paperTitle = document.createElement('h3');
  const paperNote = document.createElement('p');
  const paperList = document.createElement('ul');
  paperSection.className = 'journal-paper-results';
  paperSection.hidden = true;
  paperSection.append(paperHeading, paperTitle, paperNote, paperList);
  list.after(paperSection);
  journalControls = { backupUI, shortcuts:[], safety:mountWorkspaceSafety(status), filterHeading, clearFilters, noteHeading, paperHeading, symbolLabel, symbol, intervalLabel, interval, status,
    imageButton, paperSection, paperTitle, paperNote, paperList };
  document.addEventListener('adam:paper-replay-saved', () => { if (byId('journal').open) renderJournal(); });
  renderJournalBackupLabels();
}

byId('evidence').addEventListener('click', () => {
  evidenceVisible = !evidenceVisible;
  if (evidenceVisible && imageDisplayMode !== 'detected') chooseScreenshotLayer('detected');
  byId('evidence').setAttribute('aria-pressed', String(evidenceVisible));
  renderScreenshotReview();
  draw();
});
byId('undo').addEventListener('click', () => {
  manualLines.pop();
  draw();
});
byId('return').addEventListener('click', returnToMarket);
byId('refresh').addEventListener('click', () => loadMarket({ keepCurrent: view === 'bars' }));
byId('lens').addEventListener('change', loadMarket);
byId('symbols').addEventListener('change', (event) => {
  symbolIndex = Number(event.target.value);
  loadMarket();
  renderSymbols();
});
byId('market-search').addEventListener('input', renderMarketSearch);
byId('market-catalog').addEventListener('toggle', renderMarketCatalog);
document.addEventListener('visibilitychange',updateSnapshotVisibility);
byId('market-filters').addEventListener('click', (event) => {
  const filter = event.target.closest('button')?.dataset.marketFilter;
  if (!filter || filter === marketFilter) return;
  setMarketFilter(filter);
  renderMarketCatalog();
});
byId('snapshot-refresh').addEventListener('click', loadSnapshot);
byId('market-search').addEventListener('keydown', (event) => {
  if(event.isComposing)return;
  const results=byId('market-results');
  if(event.key==='Escape'&&Boolean(event.currentTarget.value)){
    event.preventDefault();
    event.currentTarget.value='';
    renderMarketSearch();
  }else if(event.key==='ArrowDown'){
    const first=results.querySelector('button');
    if(!results.hidden&&first){event.preventDefault();first.focus();}
  }else if(event.key==='Enter'){
    event.preventDefault();
    const group=byId('workspace-symbol-search')?.dataset.category;
    const options=group?instruments.filter(item=>item.category?.[0]===group):instruments;
    const {direct}=marketSearchMatches(event.currentTarget.value,options);
    if(direct)openMarketSearchMatch(direct);
  }
});
byId('market-results').addEventListener('keydown',event=>{
  if(event.isComposing)return;
  const buttons=[...event.currentTarget.querySelectorAll('button')];
  const index=buttons.indexOf(event.target);
  if(index<0)return;
  const input=byId('market-search'),key=event.key;
  if(key==='Escape'){
    event.preventDefault();input.value='';renderMarketSearch();input.focus();return;
  }
  if(!['ArrowUp','ArrowDown','Home','End'].includes(key))return;
  event.preventDefault();
  const next=key==='Home'?0:key==='End'?buttons.length-1:index+(key==='ArrowDown'?1:-1);
  if(next<0)input.focus();
  else buttons[Math.min(buttons.length-1,next)].focus();
});
byId('pin-symbol').addEventListener('click', () => {
  const symbol = currentSymbol()[0];
  watchlist = watchlist.includes(symbol) ? watchlist.filter((name) => name !== symbol) : [...watchlist, symbol];
  try { localStorage.setItem(watchKey, JSON.stringify(watchlist)); } catch {}
  renderSymbols();
});
byId('language').addEventListener('click', () => {
  language = 1 - language;
  try { localStorage.setItem('adam-language', language ? 'tr' : 'en'); } catch {}
  refreshLabels();
});
byId('lock-terminal').addEventListener('click', () => location.reload());
const drawer = byId('chart-drawer');
const drawerSections = [...drawer.querySelectorAll('[data-drawer-panel]')];
const drawerButtons = [...byId('drawer-nav').querySelectorAll('button')];
let activeDrawer = 'analysis-panel';
const primaryDrawerIds = new Set(['lab', 'history', 'journal']);
const drawerNav = byId('drawer-nav');
const presentDrawer=mountExperiencePanel(byId('drawer-body'));
function updateDrawerHeading() {
  const title = drawerButtons.find(button => button.dataset.drawerTarget === activeDrawer);
  byId('chart-drawer-title').textContent = title?.textContent.trim() || phrase('Chart tools', 'Grafik araçları');
  presentDrawer(activeDrawer,phrase);
}

function activateDrawerPanel(id) {
  if(activeDrawer==='journal'&&id!=='journal'){
    drawer.dispatchEvent(new Event('journal-preview-leave'));
    cancelJournalArchiveRequest();
  }
  activeDrawer = id;
  const workshop = id === 'lab' || id === 'validation';
  drawerNav.hidden = primaryDrawerIds.has(id) && !workshop;
  drawerButtons.forEach(button => {
    const target = button.dataset.drawerTarget;
    button.hidden = workshop ? !['validation', 'lab'].includes(target) : primaryDrawerIds.has(target);
  });
  for (const section of drawerSections) {
    const active = id === section.dataset.drawerPanel;
    section.hidden = !active;
    const detail = section.firstElementChild;
    if (detail instanceof HTMLDetailsElement) detail.open = active;
  }
  drawerButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.drawerTarget === id)));
  updateDrawerHeading();
  byId('drawer-body').scrollTop = 0;
}

let workbench;
function openChartDrawer(id = activeDrawer) {
  if(typeof workbench!=='undefined')workbench?.dismissInstrument();
  if(id==='pair-compare'&&pairWorkspace?.isOpen()){closeChartDrawer();pairWorkspace.focus();return;}
  // Keep the replay cursor fixed while the user reads a different panel.
  stopReplay();
  activateDrawerPanel(id);
  drawer.dataset.activePanel=id;
  if (!drawer.open) {
    if(drawer.closest('.workbench-utility'))drawer.show();
    else drawer.showModal();
    const heading = byId('chart-drawer-title');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
  localizeWorkspaceNav.route?.(id === 'lab' || id === 'validation' ? '#lab' : primaryDrawerIds.has(id) ? '#' + id : '#terminal');
  render();
  revealActiveDrawerTab(id);
  refreshChartQuickTools();
}

function openArchiveCsvPicker(){
  const field=byId('history-file');
  if(!field)return false;
  const owner=field.closest('[data-drawer-panel]');
  if(owner)openChartDrawer(owner.dataset.drawerPanel);
  for(let parent=field;parent;parent=parent.parentElement){
    if(parent instanceof HTMLDetailsElement)parent.open=true;
  }
  field.focus({preventScroll:true});
  field.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  return document.activeElement===field;
}

function openAdamResearchPanel(){
  const section=byId('validation');
  const owner=section?.closest('[data-drawer-panel]');
  if(!owner)return;
  openChartDrawer(owner.dataset.drawerPanel);
  section.open=true;
  const target=researchControls?.preview??section.querySelector(':scope > summary');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
}

function revealActiveDrawerTab(id) {
  if(drawerNav.hidden||drawerNav.scrollWidth<=drawerNav.clientWidth)return;
  const active=drawerButtons.find(button=>!button.hidden&&button.dataset.drawerTarget===id);
  if(!active)return;
  const bounds=drawerNav.getBoundingClientRect(),tab=active.getBoundingClientRect();
  if(tab.left<bounds.left)drawerNav.scrollLeft+=tab.left-bounds.left-8;
  else if(tab.right>bounds.right)drawerNav.scrollLeft+=tab.right-bounds.right+8;
}

function closeChartDrawer() {
  if (!drawer.open) return;
  if(activeDrawer==='journal')cancelJournalArchiveRequest();
  drawer.close();
}
drawer.addEventListener('cancel', event=>{event.preventDefault();closeChartDrawer();});

byId('open-chart-drawer').addEventListener('click', () => {
  chartReadingDock?.open();chartReadingDock?.ask(phrase('Chart analysis','Grafik analizi'));
});
function mountPairChartLauncher(anchor) {
  const button=anchor.ownerDocument.createElement('button');
  button.id='open-pair-chart';
  button.type='button';
  button.textContent='Compare charts';
  button.dataset.tr='Eş Grafik';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls','chart-drawer');
  button.addEventListener('click',()=>openChartDrawer('pair-compare'));
  anchor.before(button);
}
mountPairChartLauncher(byId('open-chart-drawer'));

chartQuickTools=mountChartQuickTools(
  drawerSections.find(section=>section.dataset.drawerPanel==='analysis-panel'),
  {phrase,
    chartLayer:()=>byId('layers').querySelector('[data-layer="channelWatch"]'),
    alarmPanel:()=>priceAlarmPanel?.element??byId('chart-context').querySelector('details.price-alert'),
    openLayer:control=>{
      const target=control.closest('[data-drawer-panel]');
      if(target&&target.dataset.drawerPanel!==activeDrawer)openChartDrawer(target.dataset.drawerPanel);
      for(let node=control.parentElement;node&&node!==drawer;node=node.parentElement){
        if(node instanceof HTMLDetailsElement)node.open=true;
      }
    },
    openWorkshop:()=>{
      openChartDrawer('validation');
      byId('chart-drawer-title').focus({preventScroll:true});
    },
    dismiss:closeChartDrawer
  });

chartReadingDock=mountChartReadingDock({
  chart:byId('chart-panel'),launcherAnchor:byId('open-chart-drawer'),form:byId('question-form'),
  answer:byId('question-answer'),phrase,memory:adamContext,reportStore:adamStatReports,reportTime:timeLabel,onStop:()=>{const study=chartQuestion?.studyJob;chartQuestion?.dialogueJob?.abort();cancelAdamChartRetryReceipt();chartQuestion=null;if(!study)resetGuided();draw();},
  onIndicatorFavorites:restore=>indicatorToolbar?.openFavorites(restore),
  onArchiveCsv:openArchiveCsvPicker,onResearchPanel:openAdamResearchPanel,
  imageUpload:{market:true,accept:screenshotAccept,load:lookupUploadedChart},
  getDraftIntent:input=>readAdamCloseCorrection(input)||readAdamDrawingOwnership(input,normalizeAdam)||isAdamCandleStateQuestion(input)||readAdamDataTimingQuestion(input)||chartQuestion?.candleComparisonChoice&&readAdamCandleComparisonChoice(input)||isAdamCandleComparisonQuery(input)||readAdamBreakConfirmation(input)||readAdamReadOnlyStudy(input)||readAdamRemovalQualifier(input)?getAdamDraftIntent(input):
    historyIntent(input)||readFive(input)||isAdamStructureRequest(input)||readWorkspaceAction(input)||adamRequest(input)||wantsTradePlan(input)?
      {needsChart:true,explicitMarket:null}:getAdamDraftIntent(input),getPlanEvidence:getAdamPlanEvidence,
  getPlanScope:()=>view==='bars'&&state==='ready'&&bars.length&&loadedInterval&&source&&source!=='CSV'?
    {symbol:currentSymbol()[0],interval:String(loadedInterval),source,replayEnd:replayEnd===null?null:bars[replayEnd-1]?.[0]}:null,
  getScreenshotScope:()=>view==='bars'&&state==='ready'&&bars.length&&loadedInterval&&source?
    {symbol:currentSymbol()[0],interval:String(loadedInterval),source,panel:'primary',replay:replayEnd!==null}:null,
  getImageReviewDraft:()=>view==='image'&&imageUrl&&!scanPending&&uploadState!=='reading'?
    phrase('Describe the image','Görseli açıkla'):null,
  getContext:()=>view==='image'&&imageUrl?phrase('Local chart image','Yerel grafik görseli'):view==='bars'&&state==='ready'&&loadedInterval&&source?
    [currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · '):''
});

const adamImageRoute=mountImageRoute({
  pane:byId('chart-reading-dock'),phrase,instruments,detect:detectChartHeading,owner:adamDialogueOwner,
  intervals:()=>[...byId('lens').options].filter(o=>!o.disabled&&isChartMarketPeriod(o.value)).map(o=>String(o.value)),
  resolve:value=>{
    const direct=instrumentsByName.get(value.toUpperCase());
    if(direct)return direct.name;
    const match=readAdamMarketSwitch(value+' ac');return match?.kind==='resolved'?match.instrument.name:null;
  },
  open:async({symbol,interval},signal,active)=>{
    const available=()=>active()&&chartReadingDock.isOpen()&&!byId('question-form').hasAttribute('data-adam-busy');
    const result=await preflightAdamChart({symbol,interval,type:chartType},signal,available);
    if(result==='ready'&&available()){
      chartReadingDock.showChart({protectDraft:true});
    }
    return result;
  }
});
byId('question-form').addEventListener('submit',()=>adamImageRoute.dismiss(),true);
chartReadingDock.workspace={interpret:readAdamDialogue,read:readWorkspaceAction,structure:isAdamStructureRequest,request:adamRequest,plan:wantsTradePlan,compact:true};
byId('style-range-toggle').addEventListener('click', () => {
  showStyleRange = !showStyleRange;
  render();
  closeChartDrawer();
});
byId('open-pair-chart').setAttribute('data-adam-pair-route','');
byId('open-pair-chart').addEventListener('click',event=>{
  event.stopImmediatePropagation();
  chartReadingDock?.open();chartReadingDock?.ask(phrase('Paired chart','Eş grafik'));
},true);
pairWorkspace=mountPairWorkspace({
  chart:byId('chart-panel'),pair:byId('pair-compare'),launcher:byId('open-pair-chart'),
  phrase,closeDrawer:closeChartDrawer,refresh:renderPairView,
});
// The header is the single visible analysis launcher; keep the sealed node for compatibility.
byId('market-brief-open').setAttribute('data-redundant-launcher','');

// Move the existing chart launchers; keep the original handlers, focus and gates.
const workspacePlot = document.createElement('div');
workspacePlot.className = 'workspace-plot';
const workspaceRail = document.createElement('nav');
workspaceRail.className = 'workspace-rail';
workspaceRail.setAttribute('aria-label', phrase('Chart shortcuts', 'Grafik kısayolları'));
stage.before(workspacePlot);
workspacePlot.append(workspaceRail,stage);
workspaceRail.append(byId('open-chart-drawer'),byId('open-pair-chart'));
// Keep the sealed legacy node for chart state, but remove the direct launcher.
const traceControl=byId('trace');
if(traceControl){traceControl.hidden=true;traceControl.inert=true;traceControl.style.display='none';}

const symbolSearch = byId('market-search');
const symbolResults = byId('market-results');
const symbolSearchLabel = symbolSearch.closest('label') ?? document.querySelector('label[for=market-search]');
const symbolLaunch = document.createElement('button');
symbolLaunch.type = 'button';
symbolLaunch.id = 'workspace-symbol-launch';
symbolLaunch.setAttribute('aria-haspopup','dialog');
symbolLaunch.setAttribute('aria-controls','workspace-symbol-search');
const symbolDialog = document.createElement('dialog');
symbolDialog.id = 'workspace-symbol-search';
symbolDialog.setAttribute('aria-labelledby','workspace-symbol-title');
const symbolHeader = document.createElement('header');
const symbolTitle = document.createElement('h2');
symbolTitle.id = 'workspace-symbol-title';
const symbolClose = document.createElement('button');
symbolClose.type = 'button';
symbolHeader.append(symbolTitle,symbolClose);
(symbolSearchLabel ?? symbolSearch).before(symbolLaunch);
const timeLens=byId('lens');
mountChartPeriods(timeLens);
periodPicker=mountChartSelectPopover(timeLens,{label:()=>phrase('Timeframe','Zaman dilimi')});
typePicker=mountChartSelectPopover(byId('chart-types').querySelector('select'),{label:()=>phrase('Chart type','Grafik türü')});
const timeLensLabel=timeLens?.closest('label');
if(timeLensLabel&&chartPanel.contains(timeLensLabel)){timeLensLabel.classList.add('workbench-timeframe');symbolLaunch.after(timeLensLabel);}
symbolDialog.append(symbolHeader);
if(symbolSearchLabel && !symbolSearchLabel.contains(symbolSearch))symbolDialog.append(symbolSearchLabel);
symbolDialog.append(symbolSearchLabel?.contains(symbolSearch)?symbolSearchLabel:symbolSearch);
const symbolCategories=document.createElement('div');
symbolCategories.className='workspace-symbol-categories';
const symbolBody=document.createElement('div');
symbolBody.className='workspace-symbol-body';
const symbolPreview=document.createElement('div');
symbolPreview.id='workspace-symbol-preview';
symbolPreview.append(document.createElement('strong'),document.createElement('p'),document.createElement('small'));
symbolBody.append(symbolResults,symbolPreview);
symbolDialog.append(symbolCategories,symbolBody);

const symbolGroups=new Map(instruments.filter(item=>item.category?.[0]).map(item=>[item.category[0],item.category]));
const symbolPills=[];
for(const [id,[en,tr]] of [['',['All','Tümü']],...symbolGroups]){
  const pill=document.createElement('button');
  pill.type='button';
  pill.setAttribute('aria-pressed',String(!id));
  pill.addEventListener('click',()=>{
    symbolDialog.dataset.category=id;
    symbolPills.forEach((p)=>p[0].setAttribute('aria-pressed',String(p[0]===pill)));
    renderMarketSearch();
  });
  symbolCategories.append(pill);
  symbolPills.push([pill,en,tr]);
}
document.body.append(symbolDialog);
function refreshWorkspaceChrome() {
  workbench?.refresh();periodPicker?.refresh();typePicker?.refresh();chartTabs?.refresh();
  workspaceRail.setAttribute('aria-label', phrase('Chart shortcuts', 'Grafik kısayolları'));
  const [marketName]=currentSymbol();
  if(symbolLaunch.dataset.badgeSymbol!==marketName){
    symbolLaunch.dataset.badgeSymbol=marketName;
    symbolLaunch.replaceChildren(symbolBadge(document,marketName,symbolCode(currentSymbol())),document.createTextNode(marketName));
  }
  symbolLaunch.setAttribute('aria-label',phrase('Find a symbol: ','Sembol ara: ')+currentSymbol()[0]);
  symbolTitle.textContent=phrase('Find a symbol','Sembol ara');
  symbolClose.textContent=phrase('Close','Kapat');
  symbolPills.forEach(([pill,en,tr])=>pill.textContent=phrase(en,tr));
}
refreshWorkspaceChrome();
function openWorkspaceSymbolSearch(add=null){
  chartTabSearch=add;
  symbolDialog.dataset.category='';
  symbolPills.forEach(([pill],i)=>pill.setAttribute('aria-pressed',String(i===0)));
  symbolDialog.showModal();
  renderMarketSearch();
  symbolSearch.focus();
}
symbolLaunch.addEventListener('click',()=>openWorkspaceSymbolSearch());
symbolClose.addEventListener('click',()=>symbolDialog.close());
symbolDialog.addEventListener('close',()=>{
  if(!symbolDialog.open)chartTabSearch=null;
  symbolSearch.value='';
  renderMarketSearch();
  if(document.activeElement===document.body)symbolLaunch.focus({preventScroll:true});
});
document.addEventListener('fullscreenchange',()=>{
  const root=document.fullscreenElement===chartPanel?chartPanel:document.body;
  if(symbolDialog.parentElement!==root){
    if(symbolDialog.open)symbolDialog.close();
    root.append(symbolDialog);
  }
});

async function runAdamChartTab(command){
 const rows=()=>chartTabs?.list()??[];
 const label=row=>row.symbol+' · '+row.interval+phrase('m',' dk');
 const say=(text,kind='notice')=>{
   chartQuestion={chartTabAction:{text,kind}};
   renderChartAnswer();return chartQuestion;
 };
 if(command.kind==='list'){
   const open=rows();
   say(open.length?open.map((row,i)=>(i+1)+'. '+label(row)+(row.active?phrase(' · active',' · açık'):'')).join('\n'):
     phrase('No chart tabs are available.','Kullanılabilir grafik sekmesi yok.'),'ready');return;
 }
 if(!chartTabs||!canUseChartTabs()||chartOffset!==0){
   say(phrase('This view cannot change chart tabs.','Bu görünümde grafik sekmeleri değiştirilemez.'));return;
 }
 const before=rows(),row=command.index?before[command.index-1]:null;
 let target=command.kind==='add'?(readAdamPeriodSwitch(command.query)??readAdamMarketSwitch(command.query)):null;
 if(command.kind==='add'){
   if(!target?.instrument||!['resolved','period'].includes(target.kind)){
     say(phrase('Use an exact market symbol and a supported period, e.g. XAU/USD 5m.',
       'Tam sembol ve desteklenen bir süre yaz. Örnek: “Yeni sekmede XAU/USD 5 dk aç”.'));return;
   }
   if(before.length>=8){say(phrase('Eight chart tabs are already open.','Sekiz grafik sekmesi zaten açık.'));return;}
 }else if(!row||command.kind==='close'&&before.length<2){
   say(phrase('Choose an existing tab; the last tab cannot be closed.',
     'Açık bir sekme numarası seç. Son sekme kapatılamaz.'));return;
 }
 const controller=new AbortController();
 const turn=say(phrase('Checking the chart tab…','Grafik sekmesi kontrol ediliyor…'),'working');
 turn.dialogueJob=controller;
 const options={focus:false,signal:controller.signal};
 const symbol=target?.instrument?.name??row?.symbol;
 const interval=String(target?.interval??row?.interval??loadedInterval);
 const result=command.kind==='add'?await chartTabs.add(symbol,{...options,interval}):
   command.kind==='close'?await chartTabs.close(row.id,options):await chartTabs.select(row.id,undefined,options);
 if(chartQuestion!==turn||controller.signal.aborted)return;
 const after=rows(),active=after.find(t=>t.active);
 const closed=command.kind==='close'&&after.length===before.length-1&&!after.some(t=>t.id===row.id);
 const opened=command.kind==='add'&&after.length===before.length+1&&!before.some(t=>t.id===active?.id);
 const verified=active&&active.symbol===currentSymbol()[0]&&active.interval===String(loadedInterval)&&active.type===chartType;
 if(result?.kind!=='ready'||!verified||
    (command.kind==='close'?!closed:active.symbol!==symbol||active.interval!==interval||
      (command.kind==='add'?!opened:active.id!==row.id))){
    say(phrase('The requested tab change was not verified. Check the tabs before retrying.',
      'Sekme işlemi doğrulanamadı. Yeniden denemeden önce sekmeleri kontrol et.'));return;
 }
 say(command.kind==='close'?label(row)+phrase(' tab closed.',' sekmesi kapandı.'):
   label(active)+phrase(command.kind==='add'?' opened in a new tab.':' is now active.',
     command.kind==='add'?' yeni sekmede açıldı.':' sekmesine geçildi.'),'ready');
}

function currentChartTabScope(){
  return {symbol:currentSymbol()[0],interval:String(byId('lens').value),type:chartType};
}
function canUseChartTabs(){
  return view==='bars'&&state==='ready'&&replayEnd===null&&uploadState!=='reading'&&
    !pairWorkspace?.isOpen?.()&&!feedWarning&&bars.length>0&&['Kraken','biquote'].includes(source)&&
    String(loadedInterval)===String(byId('lens').value);
}
function chartTabOwner(){
  const here=currentChartTabScope();
  return JSON.stringify([request,chartUpload,view,replayEnd,here.symbol,here.interval,here.type]);
}
function chartTabTarget(scope){
  const instrument=instrumentsByName.get(scope.symbol);
  const lens=byId('lens'),picker=byId('chart-types').querySelector('select');
  if(!instrument||!isChartMarketPeriod(scope.interval)||![...lens.options].some(o=>o.value===scope.interval&&!o.disabled)||
     !picker||![...picker.options].some(o=>o.value===scope.type&&!o.disabled))return null;
  return {instrument,lens,picker,symbol:markets[instrument.group].symbols[instrument.symbol]};
}
async function readChartTab(scope,signal){
  const target=chartTabTarget(scope);
  if(!target)return {kind:'unavailable'};
  const result=await withinRequestBudget([signal],10000,active=>fetchBars(target.symbol,scope.interval,active));
  const expected=target.symbol[1]?'Kraken':'biquote';
  return result?.source===expected&&result.series?.length?
    {kind:'ready',scope,bars:result.series,result}:{kind:'unavailable'};
}
function installChartTab(packet,scope){
  const target=chartTabTarget(scope);
  if(!canUseChartTabs()||!target||packet.result?.series!==packet.bars||!packet.bars?.length||
     packet.result.source!==(target.symbol[1]?'Kraken':'biquote'))return false;
  groupIndex=target.instrument.group;symbolIndex=target.instrument.symbol;
  target.lens.value=scope.interval;
  chartType=scope.type;target.picker.value=scope.type;
  // The existing change listener updates type toggles. chartType is already set, so it won't draw the previous scope.
  target.picker.dispatchEvent(new Event('change',{bubbles:true}));
  byId('market-search').value='';
  void loadMarket({verifiedTabBars:packet.result});
  refreshLabels();
  return state==='ready'&&currentSymbol()[0]===scope.symbol&&String(loadedInterval)===scope.interval&&chartType===scope.type;
}
chartTabs=mountChartTabs({before:chartPanel.querySelector('.terminal-header'),phrase,getScope:currentChartTabScope,
  allowed:canUseChartTabs,owner:chartTabOwner,read:readChartTab,install:installChartTab,openSearch:openWorkspaceSymbolSearch});

byId('image-next-step').addEventListener('click', (event) => {
  const action = event.currentTarget.dataset.action;
  if (action === 'review') {
    showImageScenarioOnChart();
    return;
  }
  runScanReviewAction(action);
});
byId('drawer-close').addEventListener('click', closeChartDrawer);
byId('drawer-nav').addEventListener('click', (event) => {
  const target = event.target.closest('button')?.dataset.drawerTarget;
  if (target) openChartDrawer(target);
});
drawer.addEventListener('close', () => {
  // Native close is queued. Do not collapse a panel already reopened in this turn.
  if (drawer.open) return;
  localizeWorkspaceNav.route?.(['#atlas','#mission-about'].includes(location.hash)?'#atlas':'#terminal');
  for (const section of drawerSections) {
    const detail = section.firstElementChild;
    if (detail instanceof HTMLDetailsElement) detail.open = false;
  }
  if (!drawer.open && drawerSections.some((section) => '#' + section.dataset.drawerPanel === location.hash)) {
    window.history.replaceState(null, '', '#terminal');
  }
});
function openLinkedPanel(hash) {
  const id = hash.slice(1);
  if (!drawerSections.some((section) => section.dataset.drawerPanel === id)) return false;
  openChartDrawer(id === 'lab' ? 'validation' : id);
  return true;
}
const workspaceRoute = followWorkspaceRoute(window, {
  desk: () => tradeDesk,
  closeDrawer: closeChartDrawer,
  openDrawer: openLinkedPanel,
  showSection: hash => localizeWorkspaceNav.route?.(['#atlas','#mission-about'].includes(hash)?'#atlas':'#terminal'),
});
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || !isWorkspaceLinkActivation(event,link)) return;
  if (drawerSections.some((section) => '#' + section.dataset.drawerPanel === link.hash)) {
    event.preventDefault();
    if (location.hash !== link.hash) window.history.pushState(null, '', link.hash);
    openLinkedPanel(link.hash);
  } else if (drawer.open) closeChartDrawer();
});
function syncImageKeyboardHelp() {
  const help = byId('scan-keyboard-help');
  if (!help) return;
  const active = view === 'image' && (byId('focus').getAttribute('aria-pressed') === 'true' ||
    byId('calibrate').getAttribute('aria-pressed') === 'true');
  const current = chart.getAttribute('aria-describedby') || '';
  const described = current.split(/\s+/).filter(id => id && id !== help.id);
  if (active) described.push(help.id);
  const next = described.join(' ');
  if (next && next !== current) chart.setAttribute('aria-describedby', next);
  else if (!next && current) chart.removeAttribute('aria-describedby');
  let copy = '';
  if (active && keyboardImagePoint) {
    const [x, y] = keyboardImagePoint.map(value => Math.round(value * 100));
    copy = phrase('Cursor: ' + x + '% across, ' + y + '% down. Enter marks the point.',
      'İmleç: soldan %' + x + ', üstten %' + y + '. Noktayı Enter ile işaretle.');
  } else if (active) copy = phrase(
    'Use arrow keys to move, Shift for larger steps, Enter to mark and Escape to cancel.',
    'Ok tuşlarıyla ilerle, daha büyük adım için Shift kullan. Enter işaretler, Esc iptal eder.');
  if (help.textContent !== copy) help.textContent = copy;
}

function renderScreenshotReview() {
  updateImageMarketAction();
  if(chartQuestion?.imageReading)renderChartAnswer();
  const visible = view === 'image';
  chartPanel.classList.toggle('quiet-scan', visible);
  chartPanel.dataset.readingLayer = visible ? imageDisplayMode : '';
  refreshScanViewport();
  if (journalControls?.imageButton) journalControls.imageButton.hidden = !visible || Boolean(uploadState) || scanPending || scanError || !imageCandles.some(Boolean);
  syncImageKeyboardHelp();
  if (!visible || uploadState) {
    updateScreenshotReview({ visible, upload: uploadState, uploadError: uploadMessage?.[language] }, phrase);
    return;
  }
  const manualSymbol = byId('image-match-symbol').value;
  const manualInterval = byId('image-match-interval').value;
  const { symbol, interval } = imageIdentityScope(screenshotMarket, manualSymbol, manualInterval);
  const compatibleOcrPeriod=!manualSymbol||manualSymbol===screenshotMarket?.instrument?.name;
  const traces = screenshotTraceCounts(imageCandles);
  const scale = effectivePriceScale();
  const manualPrice = Boolean(scale && scale !== automaticAxis);
  const anchorsNeedPrices = priceAnchors.length === 2 &&
    !(byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber);
  updateScreenshotReview({
    visible, ...imageIdentityEvidence(screenshotMarket,manualSymbol,manualInterval), replacementError: uploadMessage?.[language], symbol, scanPending, scanError, scanRecovery, manualSymbol: Boolean(manualSymbol), minutes: manualInterval || interval || (compatibleOcrPeriod ? screenshotMarket?.minutes : null),
    manualTime: Boolean(manualInterval), candidateMinutes:compatibleOcrPeriod?screenshotMarket?.candidateMinutes:null, resolvedIdentity: Boolean(symbol && interval), ambiguousIdentity: Boolean(screenshotMarket?.ambiguous),
    unsupported: Boolean(compatibleOcrPeriod && screenshotMarket?.unsupported && !manualInterval),
    ...traces, structure: Boolean(imageStructure), traces: imageEvidence.length,
    cropped:Boolean(focusArea),matchLimit:imageMatch?.reason,olderAnchor:imageMatch?.olderAnchor,overlay: evidenceVisible, inspection: inspectingImage, gapCount: imageGaps.length,
    geometric: summarizeVisibleChart(imageCandles,imageStructure,{priceAt:scalePrice,palette:byId('image-palette').value}),
    prettyPrice: format,
    observedLines:observedImageLines.length, imageLinesVisible, detectedLayer:imageDisplayMode==='detected',
    unpricedLines:observedImageLines.some(line=>scalePrice(line.y)===null),
    inspectionRange: scale ? [format(scale.upper), format(scale.lower)] : null, selection: byId('focus').getAttribute('aria-pressed') === 'true',
    calibration: anchorsNeedPrices || byId('calibrate').getAttribute('aria-pressed') === 'true',
    axis: manualPrice ? 'manual' : axisState === 'reading' ? 'reading' : scale ? 'auto' : 'missing',
    axisReason, ticks: automaticAxis?.count, match: imageMatch?.state, matchProvenance: imageMatch?.provenance,
    source: imageMatch?.label === 'archive' ? phrase('Archive', 'Arşiv') : imageMatch?.label,
    matchContextCheck:imageMatch?.contextCheck,matchContextCount:imageMatch?.contextCount,matchTimedOut:imageMatch?.timedOut===true,
    canExport:!scanPending&&!scanError&&traces.bodies>0,
    monochrome: byId('image-palette').value === 'mono',
  }, phrase);
}

function exportImageReading() {
  if(view!=='image'||uploadState||scanPending||scanError) return;
  const traces=screenshotTraceCounts(imageCandles);
  if(!traces.bodies)return;
  const {symbol,interval}=imageMatchScope();
  const scale=effectivePriceScale();
  const palette=byId('image-palette').value;
  const geometric=summarizeVisibleChart(imageCandles,imageStructure,{priceAt:scalePrice,palette});
  const report=makeImageEvidenceReport({
    symbol,interval,palette,geometric,cropped:Boolean(focusArea),
    ocrTimeframeMinutes:screenshotMarket?.minutes??screenshotMarket?.candidateMinutes,
    ...imageIdentityEvidence(screenshotMarket,byId('image-match-symbol').value,byId('image-match-interval').value),
    symbolManual:Boolean(byId('image-match-symbol').value),
    intervalManual:Boolean(byId('image-match-interval').value),
    axis:scale?(scale===automaticAxis?'auto':'manual'):axisState==='reading'?'reading':'missing',
    axisReason,ticks:automaticAxis?.count,
    ...traces,
    levels:observedImageLines.map(line=>({kind:line.kind,relativeY:line.y,price:scalePrice(line.y)})),
    match:imageMatch, readAt:new Date().toISOString(),
  });
  const file=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(file);
  const anchor=document.createElement('a');
  anchor.href=url;
  anchor.download='adam-orumcek-okumasi.json';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}

function showImageScenarioOnChart(){
  if(view!=='image'||uploadState==='reading'||scanPending)return;
  if(!imageScenarios&&!imageMarks.length){openChartDrawer('analysis-panel');return;}
  const selected=imageUrl;
  closeChartDrawer();
  chooseScreenshotLayer('estimated');
  requestAnimationFrame(()=>{
    if(view!=='image'||selected!==imageUrl||document.querySelector('dialog[open]'))return;
    if(chart.tabIndex<0)chart.tabIndex=0;
    chart.focus({preventScroll:true});
    stage.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
  });
}

function runScanReviewAction(action) {
  const scroll = (element) => element.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
  if (action === 'replace') { byId('quick-image').click(); return; }
  if (action === 'match') { byId('match-image').click(); return; }
  if (action === 'match-review') {
    if(view!=='image'||imageMatch?.state!=='match')return;
    const selectedImage=imageUrl, selectedMatch=imageMatch;
    openChartDrawer('analysis-panel');
    const panel=byId('image-match-review');
    for(let el=panel;el&&el!==drawer;el=el.parentElement)if(el instanceof HTMLDetailsElement)el.open=true;
    requestAnimationFrame(()=>{
      if(view!=='image'||imageUrl!==selectedImage||imageMatch!==selectedMatch||
        !drawer.open||activeDrawer!=='analysis-panel'||panel.hidden||!panel.open)return;
      drawImageMatch();
      panel.querySelector(':scope > summary')?.focus({preventScroll:true});
      scroll(panel);
    });
    return;
  }
  if (action === 'export-reading') { exportImageReading(); return; }
  if (action === 'review') { showImageScenarioOnChart(); return; }
  if (action === 'jump') {
    if (view === 'image') {
      if(chart.tabIndex<0)chart.tabIndex=0;
      chart.focus({preventScroll:true});scroll(stage);
    }
    return;
  }
  if (action === 'archive') { openArchiveCsvPicker(); return; }
  if (action === 'overlay') { byId('evidence').click(); scroll(stage); return; }
  if (action === 'levels') {
    if (imageDisplayMode !== 'detected') {
      imageLinesVisible=true;
      chooseScreenshotLayer('detected');
    } else {
      imageLinesVisible=!imageLinesVisible;
      renderScreenshotReview();
      draw();
    }
    return;
  }
  if (action === 'inspection') {
    chooseScreenshotLayer('detected');
    scroll(stage);
    return;
  }
  if (action === 'identity') {
    const scope = byId('image-match-scope');
    const owner = scope.closest('[data-drawer-panel]');
    if (owner) openChartDrawer(owner.dataset.drawerPanel);
    for (let parent = scope; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
    const identity=imageMatchScope();
    const select = byId(identity.symbol&&!identity.interval?'image-match-interval':'image-match-symbol');
    select.focus({ preventScroll: true });
    scroll(select);
    return;
  }
  if (action !== 'crop' && action !== 'calibrate') return;
  byId('scan-advanced').open = true;
  if (action === 'crop') byId('focus').click();
  else if (priceAnchors.length === 2 && !(byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber)) {
    const field = byId('upper-price');
    field.focus({ preventScroll: true });
    scroll(field);
    return;
  } else if (byId('calibrate').getAttribute('aria-pressed') !== 'true') byId('calibrate').click();
  if (chart.tabIndex < 0) chart.tabIndex = 0;
  chart.focus({ preventScroll: true });
  scroll(stage);
}

const keyboardHelp = document.createElement('p');
keyboardHelp.id = 'scan-keyboard-help';
keyboardHelp.className = 'scan-keyboard-help';
keyboardHelp.setAttribute('role', 'status');
chart.after(keyboardHelp);

updateScreenshotReview = createScanReview(stage, byId('quick-image'), runScanReviewAction);
updateScanViewport = createScanViewport(stage, (action) => {
  if (scanModes.includes(action)) { chooseScreenshotLayer(action); return; }
  if (action === 'axis') { readScreenshotAxis(); return; }
  if (action === 'clear') { byId('clear-focus').click(); return; }
  if (action === 'crop' || action === 'calibrate') { runScanReviewAction(action); return; }
  const delta = { left: [65, 0], right: [-65, 0], up: [0, 65], down: [0, -65] }[action];
  changeScreenshotViewport(delta || action);
});
updateBrokerPriceCompare=mountBrokerPriceCompare(byId('chart-context'),{
  load:({symbol,interval},signal)=>{
    const own=instrumentsByName.get(symbol);
    if(!own)return Promise.reject(new Error('unknown symbol'));
    const instrument=markets[own.group].symbols[own.symbol];
    return withinRequestBudget([signal],10000,active=>fetchBars(instrument,interval,active))
      .then(data=>({...data,publicSymbol:data.source==='Kraken'?(instrument[1]||symbol):symbolCode(instrument)}));
  },
  phrase,format:value=>value.toLocaleString(language?'tr-TR':'en-US',{maximumFractionDigits:8}),time:timeLabel,
});
installJournalControls();
byId('language').addEventListener('click', renderJournalBackupLabels);

function openDeviceBackup() {
  const journalPanel = byId('journal');
  const owner = journalPanel.closest('[data-drawer-panel]');
  if (!owner) return;
  openChartDrawer(owner.dataset.drawerPanel);
  journalPanel.open = true;
  const heading = journalControls.backupUI.heading;
  heading.parentElement.open = true;
  heading.focus();
}
journalControls.shortcuts.push(mountLocalBackupShortcut(archiveHeader, { open: openDeviceBackup, phrase }));


updateWorkspaceShortcuts = mountWorkspaceShortcuts(byId('terminal'), {
  restore: restoreWorkspace,
  favorites: () => {
    const list = byId('watchlist');
    if (!list) return;
    for (let parent = list; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
    list.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
    (list.querySelector('button') ?? byId('pin-symbol'))?.focus({ preventScroll: true });
  },
  release: releaseLabel,
});

localizeWorkshopLab = mountWorkshopLab(byId('benchmark-periods'), phrase);
const missionShell = installMissionShell({header:document.querySelector('.site-header'),terminal:byId('terminal'),
  atlas:byId('atlas'),nav:document.querySelector('.top-nav'),shortcuts:document.querySelector('.workspace-shortcuts'),
  chartPanel,motionControl:byId('scene-motion'),onTheater:active=>{if(active)galaxy?.pause();else if(motionAllowed())galaxy?.resume();},
  sceneBusy:()=>Boolean(uploadState==='reading' || scanPending || axisState==='reading' || replayTimer!==null ||
    chartDrag || viewportDrag || state==='loading' || document.documentElement.hasAttribute('data-adam-starting'))});
localizeWorkspaceNav = simplifyWorkspaceNav(document.querySelector('.top-nav'), drawer, phrase);
const tradeDesk = mountTradeDesk(document,{
  automatic:true,onOpen:stopReplay,onClose:workspaceRoute.deskClosed,autoInitialStyle:()=>autoProfileForChart(byId('lens').value),
  anchor:document.querySelector('.mission-view-title')??byId('terminal').firstElementChild??byId('terminal'),watchAnchor:chartPanel.querySelector('.terminal-header'),phrase,
  symbols:()=>[currentSymbol()[0],...watchlist,'XAU/USD','BTC/USD','EUR/USD','COPPERUSDT']
    .filter(name=>instrumentsByName.has(name)),
  otherSymbols:()=>[...instrumentsByName.keys()],
  sourceFor:name=>{
    const item=instrumentsByName.get(name);
    if(item)return markets[item.group].symbols[item.symbol][1]?'Kraken':'biquote';
  },
  sessionLookup:(scope,signal,{statusOnly=false}={})=>createBiquoteScanStatus(scope,name=>{
    const item=instrumentsByName.get(name);
    return item&&markets[item.group].symbols[item.symbol];
  },signal,{preservePartialStatuses:statusOnly,request:(path,active)=>requestBiquoteScanJson(path,active,{cache:'no-store'})}),
  load:async(name,interval,signal,budget)=>{
    const item=instrumentsByName.get(name);
    const instrument=markets[item.group].symbols[item.symbol];
    const result=isLiveInterval(interval)?
      await fetchScanMarketCandles(instrument,interval,signal,budget):await fetchBars(instrument,interval,signal);
    const providerState=name===currentSymbol()[0]&&interval===loadedInterval&&source===result.source&&liveState.key===liveScopeKey()?
      visibleBiquoteMarketStatus(liveState):null;
    return {...result,providerState};
  },
  openChart:(name,interval,mode,frozen,origin)=>{
    const item=instrumentsByName.get(name);
    if(!item)return;
    autoPin=false;dismissedConfirmation='';
    activeTrackId='';
    frozenTradePlan=frozen?freezeTradePlan(name,interval,frozen,frozen.horizon??historicalSettings().horizon):null;
    frozenReport=null;
    chartLevelOrigin=frozenTradePlan&&['standard','adaptive'].includes(origin)?{plan:frozenTradePlan,mode:origin}:null;
    byId('lens').value=interval;
    if(mode&&[...byId('setup-model').options].some(option=>option.value===mode))byId('setup-model').value=mode;
    selectInstrument(item);
    const openedRequest=request;
    requestAnimationFrame(()=>{
      if(openedRequest!==request||view!=='bars'||document.querySelector('dialog[open]'))return;
      chart.focus({preventScroll:true});
      byId('terminal').scrollIntoView({block:'start',behavior:'instant'});
    });
  },
  formatPrice:priceText,formatTime:timeLabel,followHorizon:()=>historicalSettings().horizon,
  currentCost:()=>historicalSettings().total,levelMode:()=>chartLevelMode,online:()=>navigator.onLine!==false,
  study:async(plan,candidates,series,signal,{costBps:cost}={})=>{
    // Every market in this scan uses the same cost snapshot, including lanes
    // whose data arrive after the user has edited the next scan's inputs.
    if(!Number.isFinite(cost))return null;
    const span=Number(plan.interval)*60;
    const visible=series.filter(row=>row[0]+span<=plan.closedAt);
    const history=(await positionHistoryFor(plan.symbol,plan.source,plan.interval,visible)).filter(row=>row[0]+span<=plan.closedAt);
    signal.throwIfAborted();
    const report=await runPositionEvidence(history,{verified:true,symbol:plan.symbol,source:plan.source,
      interval:plan.interval,horizon:plan.horizon,cutoff:plan.closedAt,costBps:cost},signal,candidates);
    return {report,cost};
  },
});
const oldScanLaunch=document.querySelector('.trade-desk-launch');
if(oldScanLaunch){
  oldScanLaunch.hidden=true;
  oldScanLaunch.addEventListener('click',event=>{
    if(!chartReadingDock)return;
    event.stopImmediatePropagation();
    chartReadingDock.open({focus:false});
    chartReadingDock.ask(phrase('Market scan results','Tarama sonuçları'));
  },true);
}
if(missionShell.workspace)missionShell.workspace.hidden=true;
const watchDialog = byId('trade-desk');
journalControls.shortcuts.push(mountLocalBackupShortcut(watchDialog?.querySelector('.trade-desk-watch'), {
  phrase, open: () => { tradeDesk.close(); openDeviceBackup(); },
}));
function readChartAppearance(){
  const p=chartAppearance;
  const field=(id,type,en,tr,extra={})=>({id,type,label:phrase(en,tr),value:p[id],...extra});
  const candleView=view==='bars';
  const check=(id,en,tr)=>field(id,'check',en,tr,{disabled:!candleView});
  const color=(id,en,tr)=>field(id,'color',en,tr,{disabled:!candleView});
  const note=(en,tr)=>field(null,'note',en,tr);
  const calendarAvailable=Boolean(workbench?.openCalendar);
  return {
    symbol:[
      field('type','select','Chart type','Grafik türü',{disabled:!candleView,value:chartType,options:chartPresentations.map(([value,en,tr])=>({value,text:phrase(en,tr)}))}),
      field('zone','select','Time axis zone','Zaman ekseni saat dilimi',{disabled:!candleView,options:[
        {value:'UTC',text:'UTC'},{value:'Europe/Istanbul',text:phrase('Istanbul','İstanbul')},
        {value:'Europe/London',text:phrase('London','Londra')},{value:'America/New_York',text:phrase('New York','New York')}] }),
      check('watermark','Symbol watermark','Sembol filigranı'),
      note('Reports and the data window always use UTC.','Raporlar ve Veri Penceresi her zaman UTC kullanır.')
    ],
    status:[
      check('ohlc','OHLC values','OHLC değerleri'),
      check('candleChange','Candle change','Mum değişimi'),
      check('smaLegend','SMA legend','SMA açıklaması'),
      field('indicatorCatalog','action','Open indicators','İndikatörleri aç',{disabled:!indicatorToolbar})
    ],
    axis:[check('priceLine','Last price line','Son fiyat çizgisi'),check('priceLabel','Last price label','Son fiyat etiketi'),
      field('resetScale','action','Reset price scale','Fiyat ölçeğini sıfırla',{disabled:!candleView})],
    canvas:[check('horizontalGrid','Horizontal grid','Yatay ızgara'),check('verticalGrid','Vertical grid','Dikey ızgara'),
      color('gridColor','Grid color','Izgara rengi'),color('axisText','Axis text color','Eksen metin rengi'),
      color('axisBackground','Axis background','Eksen arka planı'),
      field('axisLabelSize','number','Axis text size (px)','Eksen yazı boyutu (px)',{min:9,max:15,disabled:!candleView})],
    events:[note('Economic events are listed in the calendar, not on this chart.','Ekonomik olaylar grafikte değil, takvimde listelenir.'),
      field('calendar','action','Open economic calendar','Ekonomik takvimi aç',{disabled:!calendarAvailable})],
    advanced:[
      note(candleView&&bars.length?`${revealed().length} visible-scope loaded bars · ${source||'—'}`:'No candle data loaded.',
        candleView&&bars.length?`Bu grafik kapsamında ${revealed().length} yüklü mum · ${source||'—'}`:'Yüklü mum verisi yok.'),
      note('Available history depends on the provider. These settings do not request more data.','Geçmiş veri sınırını sağlayıcı belirler. Bu ayarlar ek veri istemez.'),
      field('resetAppearance','action','Reset visual preferences','Görünüm tercihlerini sıfırla')
    ]
  };
}
function changeChartAppearance(id,value){
  if(id==='indicatorCatalog'){
    if(!indicatorToolbar||!workbench)return {kind:'invalid'};
    workbench.dismissInstrument();indicatorToolbar.openCatalog(chart);return {kind:'unchanged'};
  }
  if(id==='calendar'){
    if(!workbench?.openCalendar)return {kind:'invalid'};
    workbench.openCalendar();return {kind:'unchanged'};
  }
  if(id==='type'){
    const picker=byId('chart-types')?.querySelector('select');
    if(view!=='bars'||!picker||!chartPresentations.some(([known])=>known===value))return {kind:'invalid'};
    if(value===chartType)return {kind:'unchanged'};
    picker.value=value;picker.dispatchEvent(new Event('change',{bubbles:true}));return {kind:'changed'};
  }
  if(id==='resetScale'){
    if(view!=='bars')return {kind:'invalid'};
    manualPriceRange=null;draw();return {kind:'changed'};
  }
  if(view!=='bars'&&id!=='resetAppearance')return {kind:'invalid'};
  const result=id==='resetAppearance'?appearancePrefs.reset():appearancePrefs.set(id,value);
  if(result.kind==='changed'){chartAppearance=result.settings;applyAppearanceClasses();draw();}
  return result;
}

workbench=mountWorkbench({
  chart:chartPanel,drawer,replay:byId('replay'),reader:chartPanel.querySelector('.chart-reading-launch'),
  watch:chartPanel.querySelector('.trade-watch-launch'),symbolList:byId('watchlist'),symbolPin:byId('pin-symbol'),refreshWatch:renderFavoriteWatch,calendar:()=>mountEconomicCalendar(document,{phrase}),dataWindow:()=>candleWindow??=makeCandleWindow(),
  contextualTools:true,chartSettings:()=>mountChartAppearancePanel(document,{phrase,read:readChartAppearance,change:changeChartAppearance}),
  objectTree:()=>objectTreePanel??=mountChartObjectTree(document,{phrase,read:objectTreeSnapshot,apply:applyObjectTreeVisibility}),
  alertElement:()=>priceAlarmPanel?.element,phrase,openDrawer:openChartDrawer,closeDrawer:closeChartDrawer,
  showAlert:()=>{
    const alarm=byId('chart-context').querySelector('details.price-alert');
    if(!alarm){openChartDrawer('analysis-panel');return;}
    for(let node=alarm;node&&node!==chartPanel;node=node.parentElement){
      if(node instanceof HTMLDetailsElement)node.open=true;
    }
    const heading=alarm.querySelector('summary');
    heading?.focus({preventScroll:true});alarm.scrollIntoView({block:'nearest',behavior:'instant'});
  }
});
indicatorToolbar=mountChartIndicatorToolbar({
  chart:chartPanel,header:chartPanel.querySelector('.terminal-header'),layerButtons:byId('layers'),
  presets:byId('chart-presets'),types:byId('chart-types'),compare:byId('open-pair-chart'),
  fullscreen:byId('chart-fullscreen'),replay:byId('replay'),phrase,onOpen:stopReplay,primaryLaunch:false,
  indicatorChanges:{state:indicatorEditState,edit:changeIndicators}
});
drawingTools=mountMarketDrawingTools({canvas:chart,rail:workspaceRail,phrase,getFrame:()=>chartFrame,state:marketDrawings,redraw:draw,channelEvidence:selection=>
  freezeRegressionSelection(revealed(),{...selection,interval:loadedInterval,cutoff:Date.now()/1000}),onNoteReady:()=>{if(chartReadingDock?.isOpen())chartReadingDock.showChart();}});
if(drawingTools)chartOrbit=mountChartOrbit({
  canvas:chart,lens:byId('lens'),phrase,
  canOpen:()=>view==='bars'&&state==='ready'&&Boolean(marketDrawings.get().scope)&&
    !marketDrawings.get().mode&&!drawer.open&&!document.querySelector('dialog[open]'),
  selectObject:id=>drawingTools.chooseMode(id),
  openSaved:button=>savedDrawings?.open(button)
});
if(drawingTools&&chartOrbit)for(const [group,en,tr,glyph] of [
  ['Lines','Lines','Çizgiler','╱'],['Channels','Channels','Kanallar','∥'],['Fibonacci','Fibonacci','Fibonacci','≋'],
  ['Shapes','Shapes','Şekiller','◇'],['Notes','Notes','Notlar','T'],['Measures','Measures','Ölçümler','↥']]){
  const button=document.createElement('button');button.type='button';button.className='mw-drawing-group';
  button.dataset.drawingGroup=group;
  const label=phrase(en,tr);button.title=label;button.setAttribute('aria-label',label);
  const mark=document.createElement('span');mark.textContent=glyph;mark.setAttribute('aria-hidden','true');button.append(mark);
  button.addEventListener('click',()=>chartOrbit.openObjectsAt(button.getBoundingClientRect(),group));
  workspaceRail.append(button);
}

plotDetails=mountChartPlotDetails({plot:workspacePlot,context:byId('chart-context'),ohlc:byId('chart-ohlc'),
  upload:byId('image-upload-status'),provenance:importUI.source,phrase});
if(chartLevelNote&&workspacePlot.contains(chartLevelNote))workspacePlot.after(chartLevelNote,chartLevelToggle);


let savedDrawings=null;
if(workbench&&drawingTools){
  let drawingStorage;
  try{drawingStorage=localStorage;}catch{}
  savedDrawings=mountSavedDrawingsPanel({
    doc:document,phrase,storage:drawingStorage,
    getChart(){
      const value=marketDrawings.get();
      return view==='bars'&&state==='ready'&&replayEnd===null&&value.scope?{scope:value.scope,items:value.items,
        times:bars.map(bar=>bar[0]),label:[currentSymbol()[0],loadedInterval+phrase('m',' dk'),source].join(' · ')}:null;
    },
    apply(scope,items){
      if(view!=='bars'||state!=='ready'||replayEnd!==null||!marketDrawings.restore(scope,items))return false;
      drawingTools.refresh();draw();return true;
    },
    returnToChart(){
      const reader=chartReadingDock;
      if(reader?.isOpen())reader.showChart();
      chart.focus({preventScroll:true});
    }
  });
}
if(workbench)focusWorkspace=mountChartWorkspace({
  chart:chartPanel,phrase,adamOwnsPanels:true,contextualTools:true,openDrawingTools:chartOrbit?button=>chartOrbit.openObjectsAt(button.getBoundingClientRect(),'Lines'):null,openSavedDrawings:savedDrawings?button=>savedDrawings.open(button):null,
  getStatus(){
    const status=(mode,caption,hint=caption)=>({mode,caption,hint});
    const details=phrase('Chart details','Grafik ayrıntıları');
    if(view!=='bars')return status('image',phrase('Image','Görsel'),details);
    if(state==='loading')return status('loading',phrase('Loading…','Yükleniyor…'),details);
    if(state==='error')return status('error',phrase('Data error','Veri hatası'),details);
    if(replayEnd!==null)return status('past',phrase('History · Exit','Geçmiş · Çık'),phrase('Return to latest bar','Son muma dön'));
    if(chartOffset>0)return status('panned',phrase('Latest →','Son mum →'));
    if(source==='CSV')return status('file','CSV',details);
    if(!autoFollow)return status('paused',phrase('Enable live','Canlıyı aç'));
    if(navigator.onLine===false||feedWarning||state!=='ready'||liveCandidateContext().kind!=='ready'){
      return status('delayed',phrase('Check data','Veriyi kontrol et'),details);
    }
    return status('current',source||phrase('Data','Veri'),details);
  }
});
const workspaceSettings=byId('mission-workspace')?.querySelector('.mission-workspace-content')??byId('mission-workspace');
const updatePersonalWorkspace=mountPersonalWorkspace(workspaceSettings,{
  phrase,watchSnapshot:tradeDesk.watchSnapshot,restoreWatch:tradeDesk.restoreWatch,
  journalSnapshot:()=>{
    ensureCurrentJournal();
    return makeJournalBackup(journal,allJournalOutcomes(),undefined,readPaperDecisions(localStorage),journalPaperOutcomes);
  },
  restoreJournal:incoming=>{
    const plan=prepareJournalRestore(incoming);applyJournalRestore(plan);renderJournal();
    return plan.merged.added+plan.paper.added+plan.merged.restoredResults+plan.paper.restoredResults;
  },
  formatPrice:priceText,formatTime:timeLabel,workerUrl:new URL('../personal-notifications.js?v=92',import.meta.url),
});
const currentEvidenceButton=Object.assign(document.createElement('button'),{id:'inspect-live-evidence',type:'button',hidden:true});
currentEvidenceButton.addEventListener('click',inspectCurrentScenario);
byId('market-brief').append(currentEvidenceButton);
let macroStorage=null;
try{macroStorage=localStorage;}catch{}
const macroContext=mountMacroContext(workspaceSettings,{phrase,storage:macroStorage});
let chartBreakoutContext=null,chartBreakoutKey='';
const renderStructureContext=mountStructureContext(chartLevelStatus(),{phrase,price:priceText,time:timeLabel});
function updateChartStructureContext(readiness){
  const verified=readiness==='latest'&&view==='bars'&&replayEnd===null&&!chartOffset&&
    state==='ready'&&autoFollow&&!feedWarning&&liveCandidateContext().kind==='ready';
  const key=[request,marketRevision,loadedInterval,source,bars.at(-1)?.[0],language,verified].join('|');
  if(key===chartBreakoutKey)return;
  chartBreakoutKey=key;
  chartBreakoutContext=renderStructureContext(verified?bars:[],{intervalMinutes:loadedInterval,source,verified});
}
const updateAdaptiveObserver=mountAdaptiveObserver(byId('market-brief'),{phrase,price:priceText});
const updateTradeFollow=mountTradeFollow(byId('market-brief'),phrase,{
  formatPrice:priceText,formatTime:timeLabel,autoEvidence:true,currentCost:()=>historicalSettings().total,
  clear:()=>{dismissedConfirmation=frozenKey(frozenTradePlan);autoPin=false;frozenTradePlan=null;frozenReport=null;render();},
  selectCandidate:(old,candidate)=>{
    if(frozenTradePlan!==old||!candidate)return;
    const selected=freezeTradePlan(old.symbol,old.interval,{...candidate,source:old.source,closedAt:old.closedAt},old.horizon);
    if(!selected)return;
    if(chartLevelOrigin?.plan===old)chartLevelOrigin={...chartLevelOrigin,plan:selected};
    frozenTradePlan=selected;autoPin=false;frozenReport=null;resetTrace();render();
  },
  study:async(plan,signal)=>{
    const costs=historicalSettings(), span=Number(plan.interval)*60;
    const visible=bars.filter(row=>row[0]+span<=plan.closedAt);
    const history=(await positionHistoryFor(plan.symbol,plan.source,plan.interval,visible)).filter(row=>row[0]+span<=plan.closedAt);
    if(signal.aborted||frozenTradePlan!==plan)throw Error('cancelled');
    // Use the same market identity, price basis and frozen candle cutoff throughout.
    const options={verified:true,symbol:plan.symbol,source:plan.source,interval:plan.interval,
      horizon:plan.horizon,cutoff:plan.closedAt,costBps:costs.total,ruleVersion:plan.ruleVersion};
    const candidates=[plan];
    for(const mode of Object.keys(setupLabels)){
      if(mode===plan.mode)continue;
      const choice=scenarioFor(visible.slice(-24),mode,{cadence:span,ruleVersion:plan.ruleVersion});
      if(choice?.setup)candidates.push(choice);
    }
    const report=await runPositionEvidence(history,options,signal,candidates);
    if(!signal.aborted&&frozenTradePlan===plan){frozenReport={plan,report,cost:costs.total};draw();}
    return {report,cost:costs.total};
  },
});
const updateSpiderIndicators = mountSpiderIndicatorView(byId('market-brief'),phrase,{
  readTime:timeLabel,readPrice:priceText,onProfile:decision=>{spiderDecision=decision;renderMarketBrief(analysis);},
});
new ResizeObserver(draw).observe(chart);
if(typeof IntersectionObserver==='function'){
  new IntersectionObserver(()=>{if(view==='bars')draw();},{threshold:0.03}).observe(chart);
}
let livePaint=0;
let biquoteAlternate=false;
for(const id of ['chart-feed','feed-warning'])byId(id).setAttribute('aria-live','off');
liveMarketView=createLiveMarketView(({symbol,interval},signal)=>fetchOpenMarketCandle(symbol,interval,signal),next=>{
  liveState=next;
  probeLiveClosedBoundary();
  if(livePaint===0)livePaint=requestAnimationFrame(()=>{
    livePaint=0;
    if(view==='bars'){ renderQuoteReadiness(); draw(); }
  });
},{loadStatus:loadBiquoteMarketStatus,onQuoteSample:(sample,scope,streamToken)=>{
  if(!priceAlarmPanel||source!=='biquote'||scope.key!==liveScopeKey()||!liveViewScope()||
    document.hidden||navigator.onLine===false||feedWarning)return;
  priceAlarmPanel.feed({key:scope.key,symbol:scope.symbol[0],source,interval:scope.interval,basis:'mid',
    kind:'quote',price:sample.price,at:sample.timestamp,verified:true},streamToken);
},connect:(scope,onBar,onDisconnect,onQuote,onSample)=>{
  if(scope.symbol[1])return subscribeKrakenCandles(scope,onBar,onDisconnect);
  const host=biquoteAlternate?'wss://api.biquote.io/hubs/tick':'wss://biquote.io/hubs/tick';
  return subscribeBiquoteQuotes(scope,onQuote,()=>{biquoteAlternate=!biquoteAlternate;onDisconnect();},{host,onSample});
}});
document.addEventListener('visibilitychange',()=>{
  syncLiveMarketView();
  if(document.hidden){scenarioSpider.stop();return;}
  if(view!=='bars')return;
  // Background tabs can miss polling ticks. Recheck closed data before
  // presenting a current scenario again, without waiting for a network reply.
  refreshFrozenTradePanel();
  if(frozenTradePlan||lastComparisonScope!==scenarioReportScope())renderScenarioComparison();
  renderMarketBrief(analysis);
  renderChartScenarioPlan(analysis);
  renderQuoteReadiness();
  draw();
});
refreshLabels();
loadMarket({ remember: false });
const readCard = byId('scan-review-title')?.parentElement;
if (readCard) (stage.closest?.('.workspace-plot')??stage).after(readCard);
window.addEventListener('storage',event=>{
  if(event.storageArea===localStorage&&(event.key===journalKey||event.key===null)&&
    journalStorageBaseline!==undefined && localStorage.getItem(journalKey)!==journalStorageBaseline){
    setJournalBackupStatus(journalChangedMessage);
  }
});
function updateConnectionDisplay() {
  syncPriceAlarm();
  updateNavigation();
  if (view !== 'bars') return;
  renderPairView({refreshPeer:false});
  // The candle, scenario card and drawn levels share the same feed state.
  // Repaint on disconnect instead of waiting for the 15s polling interval.
  refreshFrozenTradePanel();
  renderScenarioComparison();
  draw();
}
window.addEventListener('offline',()=>{
  refreshConnectionRequest?.abort();
  // An older response cannot certify a peer after a connection break.
  if(comparisonController){
    comparisonController.abort();
    comparisonController=null;
    comparisonState='error';
    comparisonLastStarted=0;
  }
  if(customPair?.state==='loading'){
    customPair.controller.abort();
    customPair.state='error';
    customPair.startedAt=0;
  }
  // Keep historical candles visible, but require a fresh, same-source
  // response before the chart can show actionable levels again.
  if(view==='bars'&&state==='ready'&&source!=='CSV'&&bars.length&&!feedWarning){
    feedWarning=true;
    feedIssue='browser';
  }
  updateConnectionDisplay();
});
window.addEventListener('online',()=>{
  updateConnectionDisplay();
  if(canRetryMarket()||feedWarning){
    refreshDue=0;
    void followCandles();
  }
});
const startupHash=location.hash;
// Registered after the feed handlers so the brief reads the updated warning state.
for (const event of ['offline','online']) window.addEventListener(event,()=>{
  if(view==='bars'){renderMarketBrief(analysis);renderChartScenarioPlan(analysis);}
});
const entry=terminalEntryRoute(startupHash,drawerSections.map(section=>section.dataset.drawerPanel));
if(entry.drawer) {
  openLinkedPanel(startupHash);
  finishTerminalBoot();
  afterTerminalVisible(document,()=>tradeDesk.beginAutoScan());
} else if(entry.atlas) {
  finishTerminalBoot();
  afterTerminalVisible(document,()=>{
    requestAnimationFrame(()=>{
      if(!['#atlas','#mission-about'].includes(location.hash))return;
      missionShell.openAtlas({focus:true});
      localizeWorkspaceNav.route?.('#atlas');
    });
    tradeDesk.beginAutoScan();
  });
} else {
  // Canonicalize old anchors, and reset the scroll position after the legacy
  // document has mounted so its load handler cannot hide the chooser.
  if(!['#terminal',tradeDeskHash].includes(startupHash))window.history.replaceState(null,'','#terminal');
  requestAnimationFrame(() => {
    try { byId('terminal').scrollIntoView({block:'start',behavior:'instant'}); }
    finally {
      finishTerminalBoot();
      afterTerminalVisible(document,()=>{
        tradeDesk.beginAutoScan();
        if(entry.desk)workspaceRoute.openDesk();
        else if(location.hash==='#terminal'){
          if(workbench&&window.matchMedia('(min-width:1180px)').matches&&!drawer.open&&!document.querySelector('dialog[open]')){
            chartReadingDock.open({focus:false});
          }
          focusChartEntry(document,byId('terminal'));
        }
      });
    }
  });
}
