import SectionBlock from "@/app/components/SectionBlock";
import CopyButton from "@/app/components/CopyButton";

type Social = {
  label: string;
  href: string;
};

type ContactProps = {
  blurb: string;
  email: string;
  socials: Social[];
};

export default function Contact({ blurb, email, socials }: ContactProps) {
  return (
    <SectionBlock id="contact" label="say hi">
      <p className="text-muted">{blurb}</p>
      <div className="space-y-2 pointer-coarse:space-y-5">
        <div className="flex items-baseline gap-x-4 max-[359px]:flex-wrap">
          <span className="w-20 shrink-0 text-dim max-[359px]:w-full">email</span>
          <a
            href={`mailto:${email}`}
            className="tap-target text-fg transition-colors hover:text-muted"
          >
            {email}
          </a>
          <CopyButton value={email} />
        </div>
        <div className="flex items-baseline gap-x-4 max-[359px]:flex-wrap">
          <span className="w-20 shrink-0 text-dim max-[359px]:w-full">elsewhere</span>
          <span className="text-fg">
            {socials.map((social, i) => (
              <span key={social.label}>
                {i > 0 && <span className="text-dim"> · </span>}
                <a
                  href={social.href}
                  className="tap-target transition-colors hover:text-muted"
                >
                  {social.label}
                </a>
              </span>
            ))}
          </span>
        </div>
      </div>
    </SectionBlock>
  );
}
