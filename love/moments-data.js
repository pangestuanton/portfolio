// Data momen cadangan (fallback jika dibuka langsung via file:// protocol tanpa web server)
/** @typedef {{id: string, title: string, location: string, year: string, date?: string, description: string, image: string, alt?: string, driveUrl?: string, drivePreview?: string}} Moment */
/** @type {Window & {MOMENTS_DATA?: Moment[]}} */
const host = window;

host.MOMENTS_DATA = [
  {
    "id": "1",
    "title": "Graduation Day",
    "location": "SMA",
    "year": "2026",
    "date": "2026",
    "description": "A special milestone celebrated together, marking the completion of high school and the beginning of our next journey.",
    "image": "../assets/moments/graduate.jpg",
    "drivePreview": "https://lh3.googleusercontent.com/d/1lcXEB6TaqUsNNKRTqxdsR8Jg_SGWDS0l",
    "driveUrl": "https://drive.google.com/file/d/1lcXEB6TaqUsNNKRTqxdsR8Jg_SGWDS0l/view?usp=sharing",
    "alt": "Graduation day celebration photo"
  }
];
