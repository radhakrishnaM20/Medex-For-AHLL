'use client';

import dynamic from 'next/dynamic';

const ClientSideCustomEditor = dynamic(
	() => import( './CKEditor' ),
	{ ssr: false }
);

export default ClientSideCustomEditor;