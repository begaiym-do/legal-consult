// «Только звук» (spec 3.3): the same video service, cameras off. Not a service of its own — it asks
// the adapter for a key with the camera disabled, so switching back to video is instant.

/** Is this channel held without cameras? */
export const isAudioOnly = (channel) => channel === 'audio';
