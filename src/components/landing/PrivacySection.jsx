import { ShieldCheck } from 'lucide-react'
import Reveal from './Reveal'

const PrivacySection = () => (
  <section id="privacy" className="scroll-mt-24 bg-surface py-20 sm:py-24 lg:py-28" aria-labelledby="privacy-heading">
    <div className="container-page">
      <Reveal className="mx-auto max-w-3xl rounded-[24px] bg-surface-2 p-8 sm:p-10 lg:p-14">
        <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-accent-soft text-accent">
          <ShieldCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 id="privacy-heading" className="mt-6 text-headline font-semibold tracking-tight text-ink">
          Private by default. Public only when you choose.
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Your journal stays visible only to you until you choose to publish your profile. Nothing
          becomes public because you signed up — and you can turn it off again at any time.
        </p>
      </Reveal>
    </div>
  </section>
)

export default PrivacySection
