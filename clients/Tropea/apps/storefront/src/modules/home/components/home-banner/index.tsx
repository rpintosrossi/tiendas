import Image from "next/image"
import Link from "next/link"

type Props = {
  imageUrl: string
  href?: string
  alt?: string
}

export default function HomeBanner({ imageUrl, href, alt = "Banner" }: Props) {
  const content = (
    <div style={{ position: "relative", width: "100%", aspectRatio: "4/1", overflow: "hidden" }}>
      <Image
        src={imageUrl}
        alt={alt}
        fill
        style={{ objectFit: "cover", objectPosition: "center" }}
        sizes="100vw"
        priority={false}
      />
    </div>
  )

  if (href) {
    return (
      <a href={href} style={{ display: "block", textDecoration: "none" }}>
        {content}
      </a>
    )
  }

  return content
}
