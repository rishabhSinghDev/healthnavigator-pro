#!/bin/bash

echo "Updating Angular components to use backend API..."

# Dashboard component
if [ -f "ui/src/app/modules/precover/pages/dashboard/dashboard-updated.component.ts" ]; then
  echo "✅ Updating Dashboard component..."
  cp ui/src/app/modules/precover/pages/dashboard/dashboard.component.ts ui/src/app/modules/precover/pages/dashboard/dashboard.component.backup.ts 2>/dev/null
  cp ui/src/app/modules/precover/pages/dashboard/dashboard-updated.component.ts ui/src/app/modules/precover/pages/dashboard/dashboard.component.ts
fi

# Search component
if [ -f "ui/src/app/modules/autonav/pages/search/search-updated.component.ts" ]; then
  echo "✅ Updating Search (Find Care) component..."
  cp ui/src/app/modules/autonav/pages/search/search.component.ts ui/src/app/modules/autonav/pages/search/search.component.backup.ts 2>/dev/null
  cp ui/src/app/modules/autonav/pages/search/search-updated.component.ts ui/src/app/modules/autonav/pages/search/search.component.ts
fi

# Appointments component
if [ -f "ui/src/app/modules/precover/pages/appointments/appointments-updated.component.ts" ]; then
  echo "✅ Updating Appointments component..."
  cp ui/src/app/modules/precover/pages/appointments/appointments.component.ts ui/src/app/modules/precover/pages/appointments/appointments.component.backup.ts 2>/dev/null
  cp ui/src/app/modules/precover/pages/appointments/appointments-updated.component.ts ui/src/app/modules/precover/pages/appointments/appointments.component.ts
fi

# Provider Dashboard component
if [ -f "ui/src/app/pages/provider-dashboard/provider-dashboard-updated.component.ts" ]; then
  echo "✅ Updating Provider Dashboard component..."
  cp ui/src/app/pages/provider-dashboard/provider-dashboard.component.ts ui/src/app/pages/provider-dashboard/provider-dashboard.component.backup.ts 2>/dev/null
  cp ui/src/app/pages/provider-dashboard/provider-dashboard-updated.component.ts ui/src/app/pages/provider-dashboard/provider-dashboard.component.ts
fi

echo ""
echo "✅ All components updated to use backend API!"
echo ""
echo "Next steps:"
echo "1. Ensure backend is running: cd backend && dotnet run --urls http://localhost:5000"
echo "2. Restart Angular app: cd ui && npm start"
echo "3. Test the integration at http://localhost:4200"
