import { FRAME_HEADER_BYTES } from "@repo/protocol";

/** Wire format of one video frame: u64 little-endian timestamp in microseconds, then RGBA pixels or an encoded chunk. */
export function encodeFrame(
	timestampUs: number,
	picture: Uint8ClampedArray | Uint8Array,
): ArrayBuffer {
	const buffer = new ArrayBuffer(FRAME_HEADER_BYTES + picture.byteLength);
	new DataView(buffer).setBigUint64(0, BigInt(timestampUs), true);
	new Uint8Array(buffer, FRAME_HEADER_BYTES).set(picture);
	return buffer;
}
