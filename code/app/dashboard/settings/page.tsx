export default function SettingsPage() {
  return (
    <div className="p-8">
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your account settings and preferences</p>

        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
            <p className="text-muted-foreground">Configure your account preferences and security options.</p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Security</h2>
            <p className="text-muted-foreground">
              Manage your security settings, two-factor authentication, and biometric options.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-4">Notifications</h2>
            <p className="text-muted-foreground">Control how and when you receive notifications about your data.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
