const paths = {
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  close:
    'M6 7.4 7.4 6 12 10.6 16.6 6 18 7.4 13.4 12l4.6 4.6-1.4 1.4-4.6-4.6L7.4 18 6 16.6 10.6 12z',
  edit: 'M4 17.2V20h2.8L17.8 9 15 6.2zM19.7 7.1a1 1 0 0 0 0-1.4l-1.4-1.4a1 1 0 0 0-1.4 0L15.7 5.5l2.8 2.8z',
  add: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  reset: 'M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z',
  back: 'M9 5h12v14H9l-6-7zm1 2-4.3 5 4.3 5h9V7zm2.4 2L15 11.6 17.6 9 19 10.4 16.4 13 19 15.6 17.6 17 15 14.4 12.4 17 11 15.6 13.6 13 11 10.4z',
  arrowBack: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
  settings:
    'M12 5a7 7 0 0 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 0 0 0 6 3 3 0 0 0 0-6zM10.2 2h3.6v4h-3.6zM17.8 3.7l2.5 2.5L17.5 9 15 6.5zM22 10.2v3.6h-4v-3.6zM20.3 17.8l-2.5 2.5-2.8-2.8 2.5-2.5zM13.8 22h-3.6v-4h3.6zM6.2 20.3l-2.5-2.5L6.5 15 9 17.5zM2 13.8v-3.6h4v3.6zM3.7 6.2l2.5-2.5L9 6.5 6.5 9z',
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
