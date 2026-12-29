document.addEventListener('DOMContentLoaded', () => {
  const barChartContainer = document.getElementById('barChart');

  // Simulated 31-day visit counts matching image pattern
  const dailyVisits = [
    50, 60, 55, 65, 80, 90, 110, 120, 140, 130, 120, 110, 90, 85, 70, 60,
    65, 50, 45, 80, 95, 110, 85, 75, 60, 70, 75, 40, 30, 20, 15
  ];

  const maxVal = 200;

  dailyVisits.forEach((value) => {
    const bar = document.createElement('div');
    bar.classList.add('bar');
    const heightPercentage = (value / maxVal) * 100;
    bar.style.height = `${heightPercentage}%`;
    bar.title = `${value} visits`;
    barChartContainer.appendChild(bar);
  });
});

