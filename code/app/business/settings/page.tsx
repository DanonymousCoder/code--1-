export default function BusinessSettingsPage() {
  return (
    <div className="p-8">
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Business Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your organization settings and preferences</p>

        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Organization Details</h2>
            <p className="text-muted-foreground">Update your company information and contact details.</p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Compliance & Audit</h2>
            <p className="text-muted-foreground">Configure compliance settings and audit trail preferences.</p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">API & Integrations</h2>
            <p className="text-muted-foreground">Manage API keys and third-party integrations.</p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Billing</h2>
            <p className="text-muted-foreground">View and manage your subscription and billing information.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
