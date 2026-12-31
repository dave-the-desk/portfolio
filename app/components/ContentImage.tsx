import path from "node:path";
import Image from "next/image";
import sharp from "sharp";

export default async function ContentImage(props: {
  src: string;
  alt: string;
  title?: string;
  sizes?: string;
  className?: string;
}) {
  "use cache";

  if (!props.src.startsWith("/") || props.src.startsWith("//")) {
    return (
      <picture>
        <img {...props} alt={props.alt} loading="lazy" decoding="async" />
      </picture>
    );
  }

  const assetDirectory = /^\/(?:project|job)-assets\//.test(props.src)
    ? path.join(process.cwd(), "app", "content", "public")
    : path.join(process.cwd(), "public");
  const assetPath = props.src.replace(/^\/(?:project|job)-assets\//, "/");
  const imagePath = path.resolve(
    assetDirectory,
    `.${decodeURIComponent(assetPath.split(/[?#]/)[0])}`
  );
  if (!imagePath.startsWith(`${assetDirectory}${path.sep}`)) {
    throw new Error("Content images must stay within their asset directory");
  }

  const { width, height } = await sharp(imagePath).metadata();
  if (!width || !height) throw new Error("Content image dimensions are missing");

  return (
    <Image
      {...props}
      alt={props.alt}
      width={width}
      height={height}
      sizes={props.sizes ?? "(max-width: 896px) 100vw, 800px"}
    />
  );
}
