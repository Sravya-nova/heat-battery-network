/**
 * User & Organization Management and Audit Trail Service
 */

class AuditService {
  constructor() {
    this.users = [
      { id: "usr-01", name: "Elena Rostova", email: "admin@heatnet.io", role: "Network Administrator", siteAccess: "All Sites" },
      { id: "usr-02", name: "Marcus Vance", email: "producer@steelworks.com", role: "Heat Producer", siteAccess: "Industrial Park East" },
      { id: "usr-03", name: "Sophia Chen", email: "operator@energytwin.org", role: "Thermal-Battery Operator", siteAccess: "Storage Complex Alpha & Beta" },
      { id: "usr-04", name: "David Miller", email: "consumer@districtheat.city", role: "Heat Consumer", siteAccess: "District Heating Network" },
      { id: "usr-05", name: "Vikram Patel", email: "engineer@maintenance.io", role: "Maintenance Engineer", siteAccess: "All Equipment" },
      { id: "usr-06", name: "Claire Dupont", email: "esg@sustainability.org", role: "Financial & Sustainability Manager", siteAccess: "Reports & Ledger" }
    ];

    this.auditLogs = [
      {
        id: "audit-101",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        userName: "Sophia Chen",
        role: "Thermal-Battery Operator",
        action: "APPROVED_DISPATCH_SCHEDULE",
        details: "Approved AI LP dispatch schedule #2026-0819-01 for 24h operational window.",
        ipAddress: "192.168.1.45"
      },
      {
        id: "audit-102",
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        userName: "Elena Rostova",
        role: "Network Administrator",
        action: "UPDATED_ASSET_CAPACITY",
        details: "Increased battery-001 max thermal capacity to 10.0 MWh.",
        ipAddress: "192.168.1.10"
      }
    ];
  }

  getUsers() {
    return this.users;
  }

  logAction(userName, role, action, details) {
    const log = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userName,
      role,
      action,
      details,
      ipAddress: "127.0.0.1"
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 200) this.auditLogs.pop();
    return log;
  }

  getAuditLogs() {
    return this.auditLogs;
  }
}

module.exports = new AuditService();
