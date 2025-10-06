import { cn } from '../../lib/utils'
import { Minus, Plus, Save, RotateCcw } from 'lucide-react'
import type { Event } from '../../types/types'

interface CounterCardProps {
  event: Event
  setEvent: React.Dispatch<React.SetStateAction<Event>>
  increment: () => void
  decrement: () => void
  saveRecord: () => void
  resetLiveCounter: () => void
  countIncrement: boolean
  countDecrement: boolean
  countSave: boolean
  updateEventName?: (name: string) => void
  className?: string
}

export default function CounterCard({
  event,
  setEvent,
  increment,
  decrement,
  saveRecord,
  resetLiveCounter,
  countIncrement,
  countDecrement,
  countSave,
  updateEventName,
  className
}: CounterCardProps) {
  return (
    <section className={cn(
      'card w-full max-w-lg bg-base-100 text-base-content shadow-lg',
      className
    )}>
      <div className={cn(
        'card-body items-center text-center'
      )}>
        <h1 className={cn(
          'text-3xl md:text-4xl font-bold'
        )}>
          Counter
        </h1>
        <p className={cn(
          'text-sm text-gray-600 mb-4'
        )}>
          The data is stored in your device
        </p>

        <div className={cn(
          'stat mb-8'
        )}>
          <div className={cn(
            'stat-title text-2xl md:text-3xl'
          )}>
            current attendees
          </div>
          <div className={cn(
            'stat-value text-6xl'
          )}>
            {event.currentCount.toLocaleString()}
          </div>
        </div>

        <div className={cn(
          'flex flex-row justify-evenly gap-4 w-full items-center'
        )}>
          <button
            className={cn(
              'btn btn-soft btn-circle btn-xl border-4',
              countDecrement ? 'btn-info' : 'btn-disabled'
            )}
            onClick={decrement}
            disabled={!countDecrement}
          >
            <Minus />
          </button>
          <button
            className={cn(
              'btn btn-soft btn-circle btn-xl border-4',
              countIncrement ? 'btn-info' : 'btn-disabled'
            )}
            onClick={increment}
            disabled={!countIncrement}
          >
            <Plus />
          </button>
        </div>

        <div className={cn(
          'w-full px-4 mb-4 p-2'
        )}>
          <input
            type="text"
            placeholder="Set an event name"
            className={cn(
              'input input-bordered input-primary w-full'
            )}
            value={event.name}
            onChange={e => {
              if (updateEventName) {
                updateEventName(e.target.value);
              } else {
                setEvent(prev => ({
                  ...prev,
                  name: e.target.value,
                  updatedAt: new Date().toISOString()
                }));
              }
            }}
            maxLength={100}
          />
        </div>

        <div className={cn(
          'w-full px-4 mb-4'
        )}>
          <button
            className={cn(
              'btn btn-block',
              countSave ? 'btn-success' : 'btn-disabled'
            )}
            onClick={saveRecord}
            disabled={!countSave}
          >
            <Save /> Save count
          </button>
        </div>

        <div className={cn(
          'w-full px-4'
        )}>
          <button
            className={cn(
              'btn btn-block btn-neutral'
            )}
            onClick={resetLiveCounter}
            disabled={event.currentCount === 0}
          >
            <RotateCcw /> Reset count
          </button>
        </div>
      </div>
    </section>
  )
}