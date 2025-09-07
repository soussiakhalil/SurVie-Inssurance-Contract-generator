# Mock Data Configuration for SureVie Third-Party Integration

## Overview
To speed up development and testing, the SureVie application now includes mock data for brokers and third-party services. This eliminates the need to wait for Firebase loading and provides immediate sample data for testing the third-party integration features.

## Current Configuration
- **Mock Data is ENABLED by default** for faster testing
- The application will show "DEMO MODE" badges when using mock data
- All broker and third-party functionality works with sample data

## Sample Data Included

### Mock Brokers (6 brokers)
1. **Premier Insurance Solutions** (CA) - Rating: 4.8/5, 12 years experience
2. **Metropolitan Life Advisors** (NY) - Rating: 4.6/5, 8 years experience  
3. **Lone Star Insurance Group** (TX) - Rating: 4.9/5, 15 years experience
4. **Sunshine Financial Services** (FL) - Rating: 4.4/5, 6 years experience
5. **Pacific Northwest Insurance** (WA) - Rating: 4.7/5, 10 years experience
6. **Windy City Financial** (IL) - Rating: 4.5/5, 9 years experience

### Mock Third-Party Services (4 services)
1. **HealthCheck Medical Services** - Medical Examiner (CA)
2. **Wealth Management Pros** - Financial Advisor (NY)
3. **Insurance Law Associates** - Legal Counsel (TX)
4. **Risk Assessment Solutions** - Underwriter (FL)

## How to Switch Between Mock and Real Data

### Option 1: Service-Level Toggle (Recommended for Development)
Edit the following files to change the `useMockData` property:

**For Brokers:**
```typescript
// File: src/app/services/broker.service.ts
export class BrokerService {
  private useMockData = true; // Change to false for Firebase data
  // ...
}
```

**For Third-Party Services:**
```typescript
// File: src/app/services/third-party.service.ts
export class ThirdPartyService {
  private useMockData = true; // Change to false for Firebase data
  // ...
}
```

### Option 2: Environment-Based Configuration (Recommended for Production)
You can also configure this through environment variables:

1. Add to `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  useMockData: true // Set to false for production
};
```

2. Update the services to use environment configuration:
```typescript
import { environment } from '../environments/environment';

export class BrokerService {
  private useMockData = environment.useMockData;
  // ...
}
```

## Testing the Mock Data

### 1. Test Broker Selection
- Navigate to `/apply` and complete the life insurance questions
- You'll reach the broker selection phase with 6 sample brokers
- Try searching, filtering by state, specialization, and rating
- Select a broker and continue to third-party selection

### 2. Test Third-Party Services
- After broker selection, you'll see the third-party services phase
- Browse by service type categories or use search/filter
- Select multiple services and continue to completion

### 3. Test Standalone Components
- Visit `/third-party/brokers` for standalone broker selection
- Visit `/third-party/services` for standalone third-party management
- Visit `/broker/dashboard` for the broker dashboard (requires authentication)

## Benefits of Mock Data

✅ **Instant Loading** - No Firebase delays or network issues
✅ **Consistent Testing** - Same data every time for reliable testing
✅ **Offline Development** - Work without internet connection
✅ **Demo Ready** - Perfect for presentations and demonstrations
✅ **Search Testing** - Test all search and filter functionality immediately

## Switching to Production Data

When ready for production:

1. Set `useMockData = false` in both services
2. Ensure Firebase is properly configured
3. Add real broker and third-party data to Firestore
4. Test with real data before deployment

## Mock Data Structure

The mock data follows the exact same interfaces as the real data:
- `BrokerProfile` interface with all required fields
- `ThirdPartyEntity` interface with proper typing
- Realistic contact information, addresses, and specializations
- Proper ratings, experience levels, and verification status

## Notes

- Mock data includes realistic delays (300-600ms) to simulate network requests
- All search and filter functionality works with mock data
- The UI clearly indicates when mock data is being used
- Easy to switch back and forth for testing different scenarios

---

**Current Status: Mock data is ACTIVE** 🟢
The application is ready for immediate testing with sample broker and third-party data!
