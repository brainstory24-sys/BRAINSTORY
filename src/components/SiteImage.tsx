import Image, { type ImageProps } from "next/image";

/** next/image that also accepts photos uploaded from the dashboard (remote URLs are served as-is). */
export default function SiteImage({ src, alt, ...props }: ImageProps & { src: string }) {
  return <Image alt={alt} src={src} unoptimized={/^https?:\/\//i.test(src)} {...props} />;
}
