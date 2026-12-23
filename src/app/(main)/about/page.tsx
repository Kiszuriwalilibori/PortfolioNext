import Head from "next/head";

export default function About() {
    return (
        <>
            {/* <Head>
                <link rel="preload" as="image" href="/mobile-backgrounds/aboutme.webp" type="image/webp" />
            </Head> */}
            <Head>
                <link rel="preload" as="image" href="/mobile-backgrounds/aboutme.webp" media="(max-width: 767px)" type="image/webp" fetchPriority="high" />
                <link rel="preload" as="image" href="/backgrounds/aboutme.webp" media="(min-width: 768px)" type="image/webp" fetchPriority="high" />
            </Head>
            <section className="aboutme">
                <div className="leading-image-mobile leading-image-mobile--about" />
                <h1 className="sr-only">About me</h1>
                <div className="aboutme__content">
                    <div className="wrapper">
                        <h2 className="sr-only">Introduction</h2>
                        <p>I am a front-end developer with a passion for React and its ecosystem.</p>
                        <p>I taught myself front-end development using online resources. More recently, I qualified as an IT technician and completed one of Cisco&apos;s courses.</p>
                        <p>My interest in programming began with curiosity about the digital world around us and a desire to understand how it works. I also wanted to make a change in my life, and I have always been good at science and mathematics.</p>
                        <p>
                            I currently make a living from freelance projects. I am more interested in how websites work than in how they look. I prefer dark, rich colours (and I am prepared to accept accusations of questionable taste) to conventional corporate layouts, but I have no problem
                            adapting to a client&apos;s requirements.
                        </p>

                        <hr className="aboutmeBreak"></hr>
                        <p>
                            In my spare time, weather permitting, I enjoy cycling through the nearby forests. When I have more time, I head to the Białowieża Forest. At home, I enjoy listening to music through loudspeakers I built myself using Usher drivers. I also make homemade liqueurs, which I
                            enjoy sharing with family and friends. I am a decent cook and have a good knowledge of history.
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}
