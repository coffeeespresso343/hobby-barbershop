import { Button } from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";

const Preview = () => {
  return (
    <div className="py-10 flex flex-col gap-4 px-6 ">
      <Button size="lg" disabled>
        Primary
      </Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="light">Light</Button>
      <Button variant="outlineLight">Outline Light</Button>

      <hr />
      <Logo tone="dark" />
    </div>
  );
};

export default Preview;
