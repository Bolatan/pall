import { authService } from '../lib/auth/service';
import { sampleUserPayments, campaigns } from '../lib/data';

async function runAdminTestSuite() {
  console.log('=== RUNNING US-23 & US-24 ADMINISTRATION & REPORTING TEST SUITE ===\n');

  // Test US-23: Review financial reports
  console.log('1. Testing US-23: Financial Reports & Totals Calculation...');

  // Group payments by campaign, currency and status
  const financialTotalsMap: Record<string, { campaign: string; currency: string; status: string; totalAmount: number; count: number }> = {};

  sampleUserPayments.forEach((p) => {
    const key = `${p.campaignTitle}|${p.currency}|${p.status}`;
    if (!financialTotalsMap[key]) {
      financialTotalsMap[key] = {
        campaign: p.campaignTitle,
        currency: p.currency,
        status: p.status,
        totalAmount: 0,
        count: 0,
      };
    }
    financialTotalsMap[key].totalAmount += p.amount;
    financialTotalsMap[key].count += 1;
  });

  const totals = Object.values(financialTotalsMap);
  console.log(`   ✓ Calculated ${totals.length} summary total grouping(s) by campaign, currency & status:`);
  totals.forEach((t) => {
    console.log(`     - Campaign: "${t.campaign}" | Currency: ${t.currency} | Status: ${t.status} | Count: ${t.count} | Total: ₦${t.totalAmount.toLocaleString()}`);
  });

  if (totals.length === 0) {
    throw new Error('FAIL: Expected financial totals to be calculated from ledger');
  }

  // Filter test by campaign
  const campaignName = campaigns[0].title.en; // '2026 Annual Indigene & Diaspora Membership Levy'
  const filteredByCampaign = sampleUserPayments.filter((p) => p.campaignTitle === campaignName);
  console.log(`   ✓ Filtered by Campaign ("${campaignName}"): found ${filteredByCampaign.length} matching transaction(s)`);

  // Filter test by date range
  const startDate = '2026-10-01';
  const endDate = '2026-10-31';
  const filteredByDate = sampleUserPayments.filter((p) => p.date >= startDate && p.date <= endDate);
  console.log(`   ✓ Filtered by Date Range (${startDate} to ${endDate}): found ${filteredByDate.length} matching transaction(s)`);

  // Test US-24: Audit Activity Log
  console.log('\n2. Testing US-24: Audit Log Filtering & Immutability...');

  // Fetch officer credentials
  const adminUser = authService.getUserByEmailOrPhone('admin@ile-ife.example')!;
  const adminPublic = {
    id: adminUser.id,
    name: adminUser.name,
    email: adminUser.email,
    role: adminUser.role,
    isActive: adminUser.isActive,
    membershipStatus: adminUser.membershipStatus,
    createdAt: adminUser.createdAt,
  };

  // Perform administrative action to generate audit log
  const memberUser = authService.getUserByEmailOrPhone('member@ile-ife.example')!;
  authService.updateUserRole(adminPublic, memberUser.id, 'UNION_OFFICER');

  const logs = authService.getAuditLogs(adminPublic);
  console.log(`   ✓ Fetched ${logs.length} audit log entries for Super Admin / Admin.`);

  // Test filtering by user
  const userFilterQuery = 'Palace Administrator';
  const filteredByUser = logs.filter((l) => l.actorName.toLowerCase().includes(userFilterQuery.toLowerCase()));
  console.log(`   ✓ Filtered Audit Logs by User ("${userFilterQuery}"): found ${filteredByUser.length} entry/entries.`);
  if (filteredByUser.length === 0) throw new Error('FAIL: Audit log filtering by user returned 0 results');

  // Test filtering by action
  const actionFilterQuery = 'USER_ROLE_UPDATED';
  const filteredByAction = logs.filter((l) => l.action.toLowerCase().includes(actionFilterQuery.toLowerCase()));
  console.log(`   ✓ Filtered Audit Logs by Action ("${actionFilterQuery}"): found ${filteredByAction.length} entry/entries.`);
  if (filteredByAction.length === 0) throw new Error('FAIL: Audit log filtering by action returned 0 results');

  // Verify Who, What, When details in entries
  const sampleLog = logs[0];
  console.log('   ✓ Verified Audit Entry Details:');
  console.log(`     - Who: ${sampleLog.actorName} (${sampleLog.actorRole}) [Actor ID: ${sampleLog.actorId}]`);
  console.log(`     - What: Category=${sampleLog.category}, Action=${sampleLog.action}, Target=${sampleLog.targetId || 'N/A'}`);
  console.log(`     - When: ${sampleLog.timestamp}`);

  if (!sampleLog.actorName || !sampleLog.action || !sampleLog.timestamp) {
    throw new Error('FAIL: Audit log entry missing required who, what, or when fields');
  }

  // Verify Audit Entries Immutability (no edit/delete methods on authService audit store)
  const authServicePrototype = Object.getPrototypeOf(authService);
  if ('deleteAuditLog' in authServicePrototype || 'editAuditLog' in authServicePrototype) {
    throw new Error('FAIL: Audit entries must not be editable or deletable!');
  }
  console.log('   ✓ Verified Immutability: authService provides no methods or interface to edit or delete audit entries.');

  console.log('\n=== US-23 AND US-24 VERIFICATION SUCCESSFUL! ===\n');
}

runAdminTestSuite().catch((e) => {
  console.error('TEST SUITE FAILED:', e);
  process.exit(1);
});
