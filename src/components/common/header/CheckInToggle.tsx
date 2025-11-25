import React from 'react';
import { cn } from '../../../lib/utils/cn';

type TimerState = {
    isActive: boolean;
    offsetSeconds: number;
    anchorTimestamp: number | null;
};

type StoredTimerState = TimerState & {
    dayKey: string;
};

const TIMER_STORAGE_KEY = 'timerSession';

const DEFAULT_TIMER_STATE: TimerState = {
    isActive: false,
    offsetSeconds: 0,
    anchorTimestamp: null
};

const computeElapsedSeconds = (state: TimerState, referenceTime = Date.now()): number => {
    if (!state.isActive || !state.anchorTimestamp) {
        return state.offsetSeconds;
    }

    const delta = Math.max(0, Math.floor((referenceTime - state.anchorTimestamp) / 1000));
    return state.offsetSeconds + delta;
};

const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs
        .toString()
        .padStart(2, '0')}`;
};

const getCurrentDayKey = (date = new Date()): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const readStoredTimerState = (): StoredTimerState | null => {
    const rawValue = localStorage.getItem(TIMER_STORAGE_KEY);

    if (!rawValue) {
        return null;
    }

    try {
        const parsed = JSON.parse(rawValue) as Partial<StoredTimerState> | null;

        if (!parsed || typeof parsed.dayKey !== 'string') {
            return null;
        }

        return {
            dayKey: parsed.dayKey,
            isActive: Boolean(parsed.isActive),
            offsetSeconds:
                typeof parsed.offsetSeconds === 'number' && Number.isFinite(parsed.offsetSeconds)
                    ? Math.max(0, Math.floor(parsed.offsetSeconds))
                    : 0,
            anchorTimestamp:
                typeof parsed.anchorTimestamp === 'number' && Number.isFinite(parsed.anchorTimestamp)
                    ? parsed.anchorTimestamp
                    : null
        };
    } catch (error) {
        console.error('Error parsing saved timer session:', error);
        return null;
    }
};

const CheckInToggle: React.FC = () => {
    const [timerState, setTimerState] = React.useState<TimerState>(DEFAULT_TIMER_STATE);
    const [displaySeconds, setDisplaySeconds] = React.useState(0);
    const [hasHydrated, setHasHydrated] = React.useState(false);
    const dayKeyRef = React.useRef(getCurrentDayKey());

    // Hydrate timer state from localStorage on mount
    React.useEffect(() => {
        const todayKey = getCurrentDayKey();
        const storedState = readStoredTimerState();

        if (storedState && storedState.dayKey === todayKey) {
            setTimerState({
                isActive: storedState.isActive,
                offsetSeconds: storedState.offsetSeconds,
                anchorTimestamp: storedState.anchorTimestamp
            });
            setDisplaySeconds(computeElapsedSeconds(storedState));
        } else {
            setTimerState(DEFAULT_TIMER_STATE);
            setDisplaySeconds(0);
            localStorage.removeItem(TIMER_STORAGE_KEY);
        }

        dayKeyRef.current = todayKey;
        setHasHydrated(true);
    }, []);

    // Persist timer state whenever it changes post hydration
    React.useEffect(() => {
        if (!hasHydrated) {
            return;
        }

        const todayKey = getCurrentDayKey();

        const payload: StoredTimerState = {
            ...timerState,
            dayKey: todayKey
        };

        localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(payload));
    }, [timerState, hasHydrated]);

    // Reset the timer at the start of each new day
    React.useEffect(() => {
        if (!hasHydrated) {
            return;
        }

        const evaluateDayChange = () => {
            const todayKey = getCurrentDayKey();

            if (dayKeyRef.current === todayKey) {
                return;
            }

            dayKeyRef.current = todayKey;
            setTimerState(DEFAULT_TIMER_STATE);
            setDisplaySeconds(0);
            localStorage.removeItem(TIMER_STORAGE_KEY);
        };

        const intervalId = window.setInterval(evaluateDayChange, 60_000);
        evaluateDayChange();

        return () => {
            window.clearInterval(intervalId);
        };
    }, [hasHydrated]);

    // Drive the ticking display while the timer is active
    React.useEffect(() => {
        if (!timerState.isActive || !timerState.anchorTimestamp) {
            setDisplaySeconds(timerState.offsetSeconds);
            return;
        }

        const updateDisplay = () => {
            setDisplaySeconds(computeElapsedSeconds(timerState));
        };

        updateDisplay();

        const intervalId = setInterval(updateDisplay, 1000);

        return () => {
            clearInterval(intervalId);
        };
    }, [timerState]);

    const toggleTimer = () => {
        setTimerState(prevState => {
            const currentElapsed = computeElapsedSeconds(prevState);

            if (prevState.isActive) {
                const nextState: TimerState = {
                    isActive: false,
                    offsetSeconds: currentElapsed,
                    anchorTimestamp: null
                };
                setDisplaySeconds(currentElapsed);
                return nextState;
            }

            const nextState: TimerState = {
                isActive: true,
                offsetSeconds: currentElapsed,
                anchorTimestamp: Date.now()
            };
            setDisplaySeconds(currentElapsed);
            return nextState;
        });
    };

    return (
        <div className="flex items-center gap-2">
            <button
                id="check-in-toggle"
                onClick={toggleTimer}
                className={cn(
                    'relative w-10 h-6 rounded-full transition-colors duration-300 cursor-pointer',
                    timerState.isActive ? 'bg-[#008080]' : 'bg-gray-300'
                )}
            >
                <span
                    className={cn(
                        'absolute top-1/2 -translate-y-1/2 left-0 w-3 h-3 bg-white rounded-full transition-transform duration-300',
                        timerState.isActive ? 'translate-x-5' : 'translate-x-1'
                    )}
                />
            </button>

            <label htmlFor="check-in-toggle" className="flex items-center gap-2.5 text-base font-semibold cursor-pointer">
                {timerState.isActive ? 'IN' : 'OUT'}
                <div className={cn('flex items-center justify-between min-w-[105px]', timerState.isActive ? 'text-[#008080]' : 'text-black')}>
                    <span>{formatTime(displaySeconds)}</span>
                    <span>Hrs</span>
                </div>
            </label>
        </div>
    );
};

export default CheckInToggle;