export default async function handler(req, res) {
  res.status(200).json({
    plantNet: !!process.env.PLANTNET_API_KEY,
    googleMaps: !!process.env.GOOGLE_MAPS_API_KEY,
    plantNetProject: process.env.PLANTNET_PROJECT || "all",
  });
}
