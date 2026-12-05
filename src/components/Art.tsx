/** One of the engraved illustrations, faded at the edges so it sits on the night sky. */
export function Art({ name, alt, width, height, eager, className = "" }: {
  name: "astronomer" | "traveller" | "couple" | "portrait" | "europe"; alt: string; width: number; height: number; eager?: boolean; className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static pre-sized artwork, no optimisation service needed
    <img className={`art ${className}`} src={`/art/${name}.webp`} alt={alt} width={width} height={height}
      loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}
