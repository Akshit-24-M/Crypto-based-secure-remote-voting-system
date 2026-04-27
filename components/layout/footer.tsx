// components/layout/footer.tsx — Footer with disclaimer
export function Footer() {
  return (
    <footer className="w-full border-t border-border/50 bg-background/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded gradient-cosmic flex items-center justify-center">
              <span className="text-xs">🔒</span>
            </div>
            <span className="text-sm font-medium gradient-cosmic-text">PrivyVote</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Research prototype — not for production use. Demonstrates privacy-preserving voting architecture.
          </p>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} PrivyVote
          </p>
        </div>
      </div>
    </footer>
  );
}
