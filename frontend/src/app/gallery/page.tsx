import Image from "next/image";

export const metadata = {
  title: "Galerie",
  description: "Unsere besten Arbeiten – Haarschnitte, Stylings und mehr.",
};

const galleryImages = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  src: `/images/gallery/${i + 1}.webp`,
  alt: `I'J Effect Arbeit ${i + 1}`,
}));

export default function GalleryPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-4">
            Galerie
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Unsere besten Arbeiten – Haarschnitte, Stylings und mehr
          </p>
        </div>

        <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
          {galleryImages.map((img) => (
            <div
              key={img.id}
              className="break-inside-avoid rounded-xl overflow-hidden border border-border hover:border-white/10 transition-colors"
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={400}
                height={500}
                className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
