type PostCoverProps = {
  title: string;
  imageUrl: string | null;
};

/** Fills its (relative) parent with the cover image, or a branded tile when there is none. */
export default function PostCover({ title, imageUrl }: PostCoverProps) {
  if (!imageUrl) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-primary">
        <span className="material-symbols-outlined relative text-5xl text-white/80">auto_stories</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={title}
      className="absolute inset-0 h-full w-full object-cover "
      src={imageUrl}
    />
  );
}
