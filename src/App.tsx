import { Minus, Plus, Save, RotateCcw, Edit3, Trash2 } from 'lucide-react'
import { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { EventRecord, Event } from './types/types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  const [liveCount, setLiveCount] = useLocalStorage<number>('eventLiveCounter', 0);
  const [eventRecords, setEventRecords] = useLocalStorage<EventRecord[]>('eventRecords', []);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<EventRecord | null>(null);
  const [eventTitle, setEventTitle] = useLocalStorage<Event['name']>('eventName', '');
  const nameInputRef = useRef<HTMLInputElement>(null);
  const countInputRef = useRef<HTMLInputElement>(null);

  const MAX_COUNT = 999999999;

  const countIncrement = liveCount < MAX_COUNT;
  const countDecrement = liveCount > 0;

  const increment = () => {
    if (countIncrement) {
      setLiveCount(prev => Math.min(prev + 1, MAX_COUNT));
    }
  };

  const decrement = () => {
    if (countDecrement) {
      setLiveCount(prev => Math.max(prev - 1, 0));
    }
  };

  const resetLiveCounter = () => {
    setLiveCount(0);
  };

  const countSave = liveCount > 0 || eventRecords.length === 0;

  const saveRecord = () => {
    if (!countSave) return;

    const id = uuidv4();
    const timestamp = new Date().toISOString();
    const newRecord: EventRecord = {
      id,
      count: liveCount,
      timestamp,
      name: eventTitle || undefined
    };
    setEventRecords(prev => [...prev, newRecord]);
    setLiveCount(0);
    setEventTitle('');
  };

  const openEditModal = (record: EventRecord) => {
    setEditingRecord(record);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingRecord(null);
    if (nameInputRef.current) nameInputRef.current.value = '';
    if (countInputRef.current) countInputRef.current.value = '';
  };

  const saveEditedRecord = () => {
    if (!editingRecord || !nameInputRef.current || !countInputRef.current) return;

    const newName = nameInputRef.current.value.trim();
    const newCountStr = countInputRef.current.value.trim();

    if (newCountStr === '') {
      alert('Count is required.');
      return;
    }

    const newCount = parseInt(newCountStr, 10);
    if (isNaN(newCount) || newCount < 0 || newCount > MAX_COUNT) {
      alert(`Count must be a valid number between 0 and ${MAX_COUNT.toLocaleString()}.`);
      return;
    }

    if (newName.length > 100) {
      alert('Event name must be 100 characters or less.');
      return;
    }

    setEventRecords(prev =>
      prev.map(r =>
        r.id === editingRecord.id
          ? { ...r, count: newCount, name: newName || undefined }
          : r
      )
    );

    closeEditModal();
  };

  const deleteRecord = (id: string) => {
    if (confirm(`Are you sure you want to delete this record? ID: ${id.slice(0, 8)}...`)) {
      setEventRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  useEffect(() => {
    if (isEditModalOpen && editingRecord) {
      if (nameInputRef.current) {
        nameInputRef.current.value = editingRecord.name || '';
      }
      if (countInputRef.current) {
        countInputRef.current.value = editingRecord.count.toString();
      }
    }
  }, [isEditModalOpen, editingRecord]);

  return (
    <>
      <Header />
      <div className="container mx-auto flex flex-col justify-center items-center h-screen">
        <div className='card w-full max-w-lg bg-accent text-base-content shadow-lg'>
          <div className='card-body items-center text-center'>
            <h1 className='text-3xl md:text-4xl font-bold'>
              Counter
            </h1>

            <div className="stat mb-8">
              <div className="stat-title text-2xl md:text-3xl ">
                current attendees
              </div>
              <div className="stat-value text-6xl">
                {liveCount.toLocaleString()}
              </div>
            </div>

            <div className="flex flex-row justify-evenly gap-4 w-full items-center">
              <button
                className={`btn btn-soft btn-circle btn-xl border-4 ${countDecrement ? 'btn-info' : 'btn-disabled'}`}
                onClick={decrement}
                disabled={!countDecrement}
              >
                <Minus />
              </button>
              <button
                className={`btn btn-soft btn-circle btn-xl border-4 ${countIncrement ? 'btn-info' : 'btn-disabled'}`}
                onClick={increment}
                disabled={!countIncrement}
              >
                <Plus />
              </button>
            </div>
            
            <div className='w-full px-4 mb-4 p-2'>
              <input
                type="text"
                placeholder="Set an event name"
                className="input input-bordered input-primary w-full"
                value={eventTitle}
                onChange={e => setEventTitle(e.target.value)}
                maxLength={100}
              />
            </div>

            <div className='w-full px-4 mb-4'>
              <button
                className={`btn btn-block ${countSave ? 'btn-success' : 'btn-disabled'}`}
                onClick={saveRecord}
                disabled={!countSave}
              >
                <Save /> Save count
              </button>
            </div>

            <div className='w-full px-4'>
              <button
                className="btn btn-block btn-neutral"
                onClick={resetLiveCounter}
                disabled={liveCount === 0}
              >
                <RotateCcw /> Reset count
              </button>
            </div>
          </div>
        </div>
  
        <div className="w-full mt-8">
          <h2 className="text-2xl font-bold mb-4 text-center">Saved Records</h2>
          {eventRecords.length === 0 ? (
            <p className="text-center text-gray-500">No records yet. Save your first count!</p>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {eventRecords.map((record) => (
                <div key={record.id} className="card bg-accent shadow-lg">
                  <div className="card-body">
                    <h3 className="card-title truncate">
                      attendees in {record.name || eventTitle || 'event'}:
                    </h3>
                    <p className="text-4xl font-bold text-center">{record.count.toLocaleString()} </p>
                    <div className="card-actions justify-end mt-2">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => openEditModal(record)}
                      >
                        <Edit3 size={16} className="mr-1" />
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-error"
                        onClick={() => deleteRecord(record.id)}
                      >
                        <Trash2 size={16} className="mr-1" />
                        Delete
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 text-end">
                      {format(new Date(record.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />

      {/* Edit Modal */}
      <div className={`modal ${isEditModalOpen ? 'modal-open' : ''}`}>
        <div className="modal-box">
          <h3 className="font-bold text-lg">Edit Record</h3>
          <div className="form-control w-full">
            <label className="label">
              <span className="label-text">Event Name</span>
            </label>
            <input
              type="text"
              ref={nameInputRef}
              placeholder="Event name"
              className="input input-bordered w-full"
              maxLength={100}
            />
          </div>
          <div className="form-control w-full mt-4">
            <label className="label">
              <span className="label-text">Attendance Count</span>
            </label>
            <input
              type="number"
              ref={countInputRef}
              placeholder="Count"
              className="input input-bordered w-full"
              min="0"
              max={MAX_COUNT}
            />
          </div>
          <div className="modal-action">
            <button className="btn btn-primary" onClick={saveEditedRecord}>
              Save
            </button>
            <button className="btn" onClick={closeEditModal}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
