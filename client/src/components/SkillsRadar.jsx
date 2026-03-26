import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const SkillsRadar = ({ data }) => {
  const chartData = {
    labels: ['Technical', 'Communication', 'Leadership', 'Problem Solving', 'Tools'],
    datasets: [
      {
        label: 'Skill Categories',
        data: [
          data.technical,
          data.communication,
          data.leadership,
          data.problem_solving,
          data.tools,
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Skills Radar',
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  return (
    <div className="chart-wrapper">
      <Radar data={chartData} options={options} />
    </div>
  );
};

export default SkillsRadar;