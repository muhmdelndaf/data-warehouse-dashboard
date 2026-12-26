/** Two builds from one codebase: the client-facing site (default) and the
 *  technical one for Mohamed, which keeps the provenance and data notes. */
export const IS_TECHNICAL = process.env.NEXT_PUBLIC_VARIANT === 'technical';
