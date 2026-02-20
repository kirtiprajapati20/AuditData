export function getDeviceInfo() {
  const ua = navigator.userAgent;

  let os = 'Unknown OS';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  let browser = 'Unknown Browser';
  if (ua.includes('Chrome') && !ua.includes('Edg')) browser = 'Chrome';
  else if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';

  const isMobile = /Mobi|Android|iPhone|iPad/i.test(ua);
  const deviceType = isMobile ? 'Mobile' : 'Desktop';

  let model = 'Unknown Model';

  if (os === 'Android') {
    const androidStr = ua.slice(ua.indexOf('Android'));
    const semiIndex = androidStr.indexOf(';');
    const endIndex = androidStr.indexOf(')');
    if (semiIndex !== -1 && endIndex !== -1 && endIndex > semiIndex) {
      model = androidStr.slice(semiIndex + 2, endIndex).trim();
    }
  }


  return { os, browser, deviceType, model, userAgent: ua };
}
