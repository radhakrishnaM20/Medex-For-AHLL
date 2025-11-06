import Document, { Html, Head, Main, NextScript } from "next/document";

class MainDocument extends Document {
  static async getInitialProps(ctx: any) {
    const initialProps = await Document.getInitialProps(ctx);
    return { ...initialProps };
  }

  render() {
    const env = process.env.NEXT_PUBLIC_ENV?.toUpperCase() || "PROD";
    return (
      <Html lang="en">
        <Head>
          {/* Primary Meta Tags */}
          <title>One Hub {env}</title>
          <meta name="title" content={`One Hub ${env}`} />
          <meta
            name="description"
            content="One Hub by Apollo Health and Lifestyle Limited"
          />

          {/* Favicon */}
          <link rel="icon" href="/favicon.ico" />
          {/* or use PNG if you have one */}
          {/* <link rel="icon" type="image/png" href="/favicon.png" /> */}

          {/* Apple Touch Icon (iOS homescreen) */}
          <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />

          {/* Open Graph / Social Media Meta Tags */}
          <meta property="og:type" content="website" />
          <meta property="og:title" content="One Hub" />
          <meta
            property="og:description"
            content="One Hub by Apollo Health and Lifestyle Limited"
          />
          <meta property="og:image" content="/og-image.png" />
          <meta property="og:url" content={`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}`} />

          {/* Theme color for browsers */}
          <meta name="theme-color" content="#ffffff" />
        </Head>
        <body>
          <Main />
          <NextScript />
          {/* Portal for modals */}
          <div id="modal-root"></div>
        </body>
      </Html>
    );
  }
}

export default MainDocument;
