# IndexedDB Migration Guide

## Overview

This document describes the migration from localStorage to IndexedDB for persistent data storage in the Event Tracker application. The migration improves data persistence and reliability while maintaining backward compatibility.

## Why IndexedDB?

- **Better Persistence**: Data is less likely to be cleared by browsers compared to localStorage
- **Larger Storage Capacity**: Supports much larger amounts of data
- **Better Performance**: More efficient for complex data operations
- **Structured Storage**: Better organization of data with object stores and indexes

## What Was Migrated

### Files Created/Modified

1. **`src/hooks/useIndexedDB.ts`** - New hook providing IndexedDB functionality with localStorage fallback
2. **`src/utils/migrationUtils.ts`** - Utility for data migration and management
3. **`src/pages/Counter.tsx`** - Updated to use the new useIndexedDB hook

### Key Features

#### useIndexedDB Hook

The `useIndexedDB` hook provides a drop-in replacement for `useLocalStorage` with the following features:

```typescript
const [event, setEvent] = useIndexedDB<Event>(`event-${eventId}`, {
  id: eventId,
  name: '',
  currentCount: 0,
  savedRecords: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}, {
  fallbackToLocalStorage: true,
  onMigration: (migratedKeys) => {
    // Handle successful migration
  },
  onError: (error) => {
    // Handle errors
  }
})
```

#### Automatic Migration

- Existing localStorage data is automatically migrated to IndexedDB on first use
- Users are notified when migration occurs
- Old localStorage data is cleaned up after successful migration

#### Fallback Mechanism

- If IndexedDB is not available (private browsing, restricted environments), the hook falls back to localStorage
- Users are notified if fallback storage is being used
- No data loss occurs during fallback

## Database Schema

### EventTrackerDB

- **Version**: 1
- **Object Store**: `events`
  - **Key Path**: `key` (string)
  - **Indexes**: `key` (unique)
  - **Data Structure**:
    ```typescript
    {
      key: string,        // Storage key (e.g., "event-123")
      value: any,         // The actual data
      timestamp: number   // Last update timestamp
    }
    ```

## Migration Process

### Automatic Migration

When a user first loads the Counter page after the migration:

1. The `useIndexedDB` hook checks for existing localStorage data
2. If event data is found, it automatically migrates to IndexedDB
3. User receives a notification about successful migration
4. Old localStorage data is removed

### Manual Migration (Optional)

For advanced use cases, the `DataMigrationManager` class provides manual migration:

```typescript
import { DataMigrationManager } from '../utils/migrationUtils'

const migrationManager = DataMigrationManager.getInstance()
const result = await migrationManager.migrateEventData()
```

## Error Handling

### Storage Errors

- If IndexedDB fails, the hook automatically falls back to localStorage
- Users are notified of storage issues
- Error details are logged to console for debugging

### Migration Errors

- If migration fails, data remains in localStorage
- Users are notified of migration issues
- No data loss occurs

## Browser Compatibility

### Supported Browsers

- Chrome 24+
- Firefox 16+
- Safari 10+
- Edge 12+

### Fallback Behavior

- Internet Explorer: Falls back to localStorage
- Private browsing mode: Falls back to localStorage
- Restricted environments: Falls back to localStorage

## Performance Considerations

### Advantages over localStorage

- Better for large datasets (records arrays)
- More efficient data retrieval
- Structured queries possible (for future features)

### Potential Drawbacks

- Slightly more complex setup
- Async operations require proper error handling
- Larger initial bundle size

## Future Enhancements

### Potential Improvements

1. **Multiple Object Stores**: Separate stores for events, records, and metadata
2. **Advanced Queries**: Search and filter capabilities
3. **Data Compression**: For very large datasets
4. **Sync Capabilities**: For multi-device synchronization

### Migration Strategy

The current implementation allows for easy future enhancements:

- Object store structure can be extended
- New indexes can be added
- Additional data types can be supported

## Testing

### Manual Testing Checklist

- [x] Counter functionality works correctly
- [x] Data persists across page reloads
- [x] Increment/decrement operations work
- [x] Save record functionality works
- [x] Edit/delete record functionality works
- [x] Migration notifications appear correctly
- [x] Fallback to localStorage works when needed

### Automated Testing

Consider adding tests for:

- IndexedDB operations
- Fallback mechanisms
- Migration utilities
- Error scenarios

## Troubleshooting

### Common Issues

1. **Data not persisting**: Check browser console for IndexedDB errors
2. **Migration not working**: Verify localStorage data format
3. **Performance issues**: Check for large datasets causing slow operations

### Debug Information

The hook provides detailed logging for:

- Storage operation success/failure
- Migration progress
- Fallback activation
- Error details

## Rollback Plan

If issues are discovered post-migration:

1. The `useIndexedDB` hook can be easily replaced with `useLocalStorage`
2. Existing IndexedDB data can be exported if needed
3. No permanent data loss occurs due to fallback mechanisms

## Conclusion

The migration to IndexedDB provides better data persistence and performance while maintaining full backward compatibility. The implementation includes robust error handling, automatic migration, and fallback mechanisms to ensure a smooth user experience.