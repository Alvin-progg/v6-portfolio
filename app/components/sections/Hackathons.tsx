import HoverPreview from "@/app/components/HoverPreview";
import SectionBlock from "@/app/components/SectionBlock";
import ListItem from "@/app/components/ListItem";

type HackathonEvent = {
  title: string;
  description: string;
  image: string;
};

export default function Hackathons({ events }: { events: HackathonEvent[] }) {
  return (
    <SectionBlock id="hackathons" label="hackathons">
      {events.map((event, i) => (
        <div key={event.title} className="group relative">
          <ListItem title={event.title} description={event.description} />
          <HoverPreview src={event.image} index={i} />
        </div>
      ))}
    </SectionBlock>
  );
}
