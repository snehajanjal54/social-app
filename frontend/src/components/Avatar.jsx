// Round avatar with the user's initial (no image storage needed)
export default function Avatar({ name = '?', size = 44 }) {
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div className="avatar" style={{ width: size, height: size, background: `hsl(${hue} 70% 55%)`, fontSize: size * 0.45 }}>
      {name[0].toUpperCase()}
    </div>
  );
}
