import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Network, ArrowRight, Shield, Users, BarChart3, Share2 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Network className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-semibold text-foreground">RumorTrace</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" className="text-foreground">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Register
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-sm font-medium text-accent uppercase tracking-wide">
                Academic Research Platform
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
                Understanding Information
                <br />
                Propagation in Social Networks
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
                RumorTrace is a research simulation platform designed to study how information - both true and false - 
                spreads through social networks. Participate in our study and contribute to academic understanding 
                of digital information dynamics.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Join the Study
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="border-border text-foreground">
                    Already registered? Sign in
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-card border-y border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">How It Works</h2>
              <p className="mt-4 text-muted-foreground">
                Experience a controlled social network environment designed for research
              </p>
            </div>
            
            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                  <Share2 className="h-7 w-7 text-secondary-foreground" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">Social Feed</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Browse and interact with posts in a familiar social media interface
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                  <Network className="h-7 w-7 text-secondary-foreground" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">Network Graph</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Visualize how information spreads through user connections in real-time
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                  <BarChart3 className="h-7 w-7 text-secondary-foreground" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Track propagation patterns with SIR model visualizations
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                  <Shield className="h-7 w-7 text-secondary-foreground" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">Fact-Check</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Access fact-checking information when it becomes available
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Research Info Section */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground">
                  About This Research
                </h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  This platform is part of an M.Sc. thesis research project at East West University, Bangladesh. 
                  The study aims to understand how different types of information propagate through social networks 
                  and how interventions like fact-checking affect spreading behavior.
                </p>
                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-medium">
                      1
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Register</span> - Provide demographic information and consent to participate
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-medium">
                      2
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Interact</span> - Browse posts and share content you find interesting
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-medium">
                      3
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Contribute</span> - Your anonymized data helps advance research
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="rounded-xl border border-border bg-card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Users className="h-6 w-6 text-accent" />
                  <h3 className="text-lg font-semibold text-foreground">Participant Information</h3>
                </div>
                <ul className="space-y-4 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">-</span>
                    All participants must be 18 years or older
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">-</span>
                    Your data is anonymized and used solely for research
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">-</span>
                    You may withdraw at any time without penalty
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">-</span>
                    This study has been approved by the university ethics committee
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">-</span>
                    Results will be published in academic literature
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Network className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold text-foreground">RumorTrace</span>
            </div>
            <div className="text-center md:text-right text-sm text-muted-foreground">
              <p>East West University, Bangladesh</p>
              <p>M.Sc. Thesis Research Project</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
