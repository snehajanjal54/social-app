// Round avatar with the user's initial; colour is derived from the name
export default function Avatar({ name = '?', size = 44 }) {
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div className="avatar" style={{ width: size, height: size, background: `linear-gradient(135deg, hsl(${hue} 80% 62%), hsl(${(hue + 40) % 360} 75% 48%))`, fontSize: size * 0.42 }}>
      {name[0].toUpperCase()}
    </div>
  );
}
