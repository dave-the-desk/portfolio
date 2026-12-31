import Image from "next/image";

export default function DesignInspiration() {
  return (
    <section className="brushed-aluminum instrument-panel inspiration-panel">
      <h2 className="projects-panel-title">
        Website Inspiration
      </h2>

      <div className="inspiration-grid">

        <div className="inspiration-image">
          <Image
            src="/refrence.webp"
            alt="Vintage Luxman K-5A stereo cassette deck"
            width={640}
            height={640}
          />
        </div>

        <div className="inspiration-content">
          <h3>Luxman K-5A</h3>

          <p className="inspiration-subtitle">
            Stereo Cassette Deck · Japan · Circa 1979
          </p>

          <p>
            The visual design of this portfolio is inspired
            by the Luxman K-5A stereo cassette deck and the
            industrial design of vintage high-fidelity
            audio equipment.
          </p>

          <p>
            The wood-grain background, brushed-aluminum
            panels, fluorescent green displays, and
            retro terminal typography reinterpret the
            physical characteristics of analog audio
            equipment as a modern digital interface.
          </p>
          
        </div>

      </div>
    </section>
  );
}
