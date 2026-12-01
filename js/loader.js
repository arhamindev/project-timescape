function makeShape(tagName, attributes) {
  const shape = document.createElementNS('http://www.w3.org/2000/svg', tagName);
  for (const name in attributes) shape.setAttribute(name, attributes[name]);
  return shape;
}

function drawDialMarks() {
  const minuteMarks = document.getElementById('wlMinuteMarks');
  const hourMarks = document.getElementById('wlHourMarks');
  if (!minuteMarks || !hourMarks) return;

  for (let degrees = 6; degrees < 360; degrees += 6) {
    if (degrees % 30 === 0) continue;
    minuteMarks.appendChild(
      makeShape('line', { x1: 100, y1: 27, x2: 100, y2: 30.2, transform: `rotate(${degrees} 100 100)` }),
    );
  }

  for (let hour = 0; hour < 12; hour++) {
    const isMainMark = hour % 3 === 0;
    const group = makeShape('g', { transform: `rotate(${hour * 30} 100 100)` });
    group.appendChild(
      makeShape('rect', {
        class: 'wl-h',
        style: `--i: ${hour}`,
        x: isMainMark ? 98.4 : 98.9,
        y: isMainMark ? 26.5 : 27,
        width: isMainMark ? 3.2 : 2.2,
        height: isMainMark ? 14 : 10,
        rx: 1,
      }),
    );
    hourMarks.appendChild(group);
  }
}

function setHandsToCurrentTime() {
  try {
    const time = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    })
      .formatToParts(new Date())
      .forEach(part => (time[part.type] = +part.value));

    const hours = (time.hour % 24) % 12;
    const loaderStyle = document.getElementById('pageLoader').style;
    loaderStyle.setProperty('--ah', hours * 30 + time.minute * 0.5 + 'deg');
    loaderStyle.setProperty('--am', time.minute * 6 + time.second * 0.1 + 'deg');
    loaderStyle.setProperty('--as', time.second * 6 + 'deg');
  } catch (error) {}
}

drawDialMarks();
setHandsToCurrentTime();
