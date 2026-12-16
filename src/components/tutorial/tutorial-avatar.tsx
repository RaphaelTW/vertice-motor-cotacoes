import Image from "next/image";
export function TutorialAvatar({
  pose,
}: {
  pose: "pensando" | "apontando" | "joinha";
}) {
  return (
    <div className="rapha-avatar" data-pose={pose}>
      <Image
        src={`/avatars/rapha-${pose}.png`}
        alt={`Rapha, Assistente Virtual do Vértice, ${pose}`}
        width={200}
        height={220}
        sizes="(max-width: 600px) 100px, 200px"
      />
    </div>
  );
}
