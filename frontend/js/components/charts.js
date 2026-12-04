/**
 * SEMS CUSTOM SVG CHARTS ENGINE (WITH SMOOTH & MEASURED ANIMATIONS)
 * Pure JavaScript & SVG for pixel-perfect fidelity to reference wireframes
 */

const escapeChartText = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const bindChartBarSelection = (container, data, onSelect) => {
  if (typeof onSelect !== 'function') return;
  container.querySelectorAll('[data-chart-index]').forEach(bar => {
    const select = () => onSelect(data[Number(bar.dataset.chartIndex)], bar.dataset.chartSeries);
    bar.addEventListener('click', select);
    bar.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select();
      }
    });
  });
};

const SEMSCharts = {
  /**
   * Render Vertical Bar Chart (e.g. MH-26, MH-27)
   */
  renderMonthlyBarChart(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
      data = [],
      yMax = 100,
      yStep = 25,
      yPrefix = '',
      barColor = '#1E70EB',
      height = 260,
      onBarClick
    } = options;

    const padding = { top: 30, right: 20, bottom: 40, left: 45 };
    const svgWidth = 850;
    const svgHeight = height;
    const chartWidth = svgWidth - padding.left - padding.right;
    const chartHeight = svgHeight - padding.top - padding.bottom;
    const scaleStep = Number.isFinite(yStep) && yStep > 0 ? yStep : 1;
    if (!data.length) {
      container.textContent = 'Chưa có dữ liệu để hiển thị.';
      return;
    }
    const dataMax = Math.max(0, ...data.map(item => Number(item.value) || 0));
    const dataScaleMax = Math.ceil(dataMax / scaleStep) * scaleStep;
    const scaleMax = Math.max(dataScaleMax, Number.isFinite(yMax) ? yMax : 0, scaleStep * 4);

    // Y ticks
    let yLinesHtml = '';
    for (let v = 0; v <= scaleMax; v += scaleStep) {
      const y = padding.top + chartHeight - (v / scaleMax) * chartHeight;
      yLinesHtml += `
        <line x1="${padding.left}" y1="${y}" x2="${svgWidth - padding.right}" y2="${y}" stroke="#E5E7EB" stroke-width="1" />
        <text x="${padding.left - 10}" y="${y + 4}" fill="#4B5563" font-size="12" text-anchor="end">${yPrefix}${v}</text>
      `;
    }

    // Bars
    const count = data.length;
    const step = chartWidth / count;
    const barWidth = Math.min(36, Math.max(12, step * 0.62));

    let barsHtml = '';
    data.forEach((item, index) => {
      const x = padding.left + index * step + (step - barWidth) / 2;
      const bHeight = Math.max((item.value / scaleMax) * chartHeight, 2);
      const y = padding.top + chartHeight - bHeight;
      const delay = (index * 0.08).toFixed(2);
      const label = escapeChartText(item.label);
      const value = Number(item.value) || 0;

      barsHtml += `
        <g class="chart-bar-group">
          <rect class="chart-bar-rect" 
                x="${x}" y="${y}" width="${barWidth}" height="${bHeight}" 
                fill="${barColor}" rx="2" ry="2"
                data-chart-index="${index}" data-chart-series="value"
                tabindex="0" role="button" aria-label="${label}: ${value}"
                style="animation-delay: ${delay}s;">
            <title>${label}: ${value}</title>
          </rect>
          <text x="${x + barWidth / 2}" y="${svgHeight - 12}" fill="#374151" font-size="12" text-anchor="middle">${label}</text>
        </g>
      `;
    });

    container.innerHTML = `
      <div style="width: 100%; overflow-x: auto;">
        <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width: 100%; min-width: 600px; height: auto; display: block;">
          <!-- Grid & Axes -->
          ${yLinesHtml}
          <!-- Baseline -->
          <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${svgWidth - padding.right}" y2="${padding.top + chartHeight}" stroke="#9CA3AF" stroke-width="1.5" />
          <!-- Left Axis -->
          <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" stroke="#9CA3AF" stroke-width="1.5" />
          <!-- Bars -->
          ${barsHtml}
        </svg>
      </div>
    `;
    bindChartBarSelection(container, data, onBarClick);
  },

  /**
   * Render Double / Grouped Bar Chart (MH-29 Left)
   */
  renderGroupedBarChart(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
      data = [],
      yMax = 400,
      height = 280,
      width = 460,
      showLabels = false,
      onBarClick
    } = options;

    const padding = { top: 35, right: 20, bottom: 40, left: 45 };
    const svgWidth = width;
    const svgHeight = height;
    const chartWidth = svgWidth - padding.left - padding.right;
    const chartHeight = svgHeight - padding.top - padding.bottom;

    // Y grid
    let yLinesHtml = '';
    const scaleMax = Number.isFinite(yMax) && yMax > 0 ? yMax : 1;
    for (let index = 0; index <= 4; index += 1) {
      const v = Math.round(scaleMax * index / 4);
      const y = padding.top + chartHeight - (v / scaleMax) * chartHeight;
      yLinesHtml += `
        <line x1="${padding.left}" y1="${y}" x2="${svgWidth - padding.right}" y2="${y}" stroke="#E5E7EB" stroke-width="1" />
        <text x="${padding.left - 8}" y="${y + 4}" fill="#4B5563" font-size="12" text-anchor="end">${v}</text>
      `;
    }

    const groupCount = data.length;
    if (!groupCount) {
      container.textContent = 'Chưa có dữ liệu để hiển thị.';
      return;
    }
    const groupStep = chartWidth / groupCount;
    const gap = Math.min(6, Math.max(2, groupStep * 0.08));
    const barWidth = Math.min(28, Math.max(10, (groupStep - 10 - gap) / 2));

    let barsHtml = '';
    data.forEach((group, index) => {
      const groupX = padding.left + index * groupStep + (groupStep - (barWidth * 2 + gap)) / 2;

      // Primary Bar (Số đăng ký)
      const h1 = (group.val1 / scaleMax) * chartHeight;
      const y1 = padding.top + chartHeight - h1;

      // Secondary Bar (Thực tế)
      const h2 = (group.val2 / scaleMax) * chartHeight;
      const y2 = padding.top + chartHeight - h2;

      const delay1 = (index * 0.16).toFixed(2);
      const delay2 = (index * 0.16 + 0.08).toFixed(2);
      const title = escapeChartText(group.title || group.label);
      const val1 = Number(group.val1) || 0;
      const val2 = Number(group.val2) || 0;
      const rate = Number.isFinite(Number(group.rate)) ? Number(group.rate) : null;
      const rateText = rate === null ? '' : ` - Tỷ lệ tham gia: ${rate.toFixed(1)}%`;
      const label = showLabels ? `
          <text x="${groupX + barWidth + gap / 2}" y="${svgHeight - 12}" fill="#1F2937" font-size="11" font-weight="500" text-anchor="middle">${escapeChartText(group.label)}</text>
      ` : '';

      barsHtml += `
        <g class="chart-group">
          <rect class="chart-bar-rect chart-selectable-bar" x="${groupX}" y="${y1}" width="${barWidth}" height="${h1}" fill="#1E70EB" stroke="#1E70EB" data-chart-index="${index}" data-chart-series="registrations" tabindex="0" role="button" aria-label="${title}, số đăng ký ${val1}" style="animation-delay: ${delay1}s;">
            <title>${title} - Đăng ký: ${val1} - Tham gia: ${val2}${rateText}</title>
          </rect>

          <rect class="chart-bar-rect chart-selectable-bar" x="${groupX + barWidth + gap}" y="${y2}" width="${barWidth}" height="${h2}" fill="#DCE8FA" stroke="#1F2937" stroke-width="1.2" data-chart-index="${index}" data-chart-series="attended" tabindex="0" role="button" aria-label="${title}, tham gia thực tế ${val2}" style="animation-delay: ${delay2}s;">
            <title>${title} - Đăng ký: ${val1} - Tham gia: ${val2}${rateText}</title>
          </rect>
          ${label}
        </g>
      `;
    });

    container.innerHTML = `
      <div style="width: 100%; overflow-x: auto;">
        <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width: 100%; min-width: ${showLabels ? '700px' : '0'}; height: auto; display: block;">
          ${yLinesHtml}
          <!-- Axes -->
          <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" stroke="#1F2937" stroke-width="1.2" />
          <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${svgWidth - padding.right}" y2="${padding.top + chartHeight}" stroke="#1F2937" stroke-width="1.2" />
          ${barsHtml}
        </svg>
      </div>
    `;
    bindChartBarSelection(container, data, onBarClick);
  },

  /**
   * Render Rating Bar Chart (MH-29 Right - Scale of 5)
   */
  renderScoreBarChart(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
      data = [],
      yMax = 5,
      height = 280,
      onBarClick
    } = options;

    const padding = { top: 35, right: 20, bottom: 40, left: 35 };
    const svgWidth = 460;
    const svgHeight = height;
    const chartWidth = svgWidth - padding.left - padding.right;
    const chartHeight = svgHeight - padding.top - padding.bottom;
    if (!data.length) {
      container.textContent = 'Chưa có dữ liệu để hiển thị.';
      return;
    }

    // Y ticks 0 to 5
    const scaleMax = Number.isFinite(yMax) && yMax > 0 ? yMax : 5;
    let yLinesHtml = '';
    for (let v = 0; v <= scaleMax; v++) {
      const y = padding.top + chartHeight - (v / scaleMax) * chartHeight;
      yLinesHtml += `
        <line x1="${padding.left}" y1="${y}" x2="${svgWidth - padding.right}" y2="${y}" stroke="#E5E7EB" stroke-width="1" />
        <text x="${padding.left - 8}" y="${y + 4}" fill="#4B5563" font-size="12" text-anchor="end">${v}</text>
      `;
    }

    const count = data.length;
    const step = chartWidth / count;
    const barWidth = 44;

    let barsHtml = '';
    data.forEach((item, index) => {
      const x = padding.left + index * step + (step - barWidth) / 2;
      const bHeight = (item.score / scaleMax) * chartHeight;
      const y = padding.top + chartHeight - bHeight;
      const delay = (index * 0.15).toFixed(2);
      const title = escapeChartText(item.title || item.label);
      const score = Number(item.score) || 0;

      barsHtml += `
        <g class="score-bar">
          <text class="chart-val-text" x="${x + barWidth / 2}" y="${y - 6}" fill="#1E70EB" font-size="12" font-weight="600" text-anchor="middle">${score.toFixed(1)}</text>
          <rect class="chart-bar-rect chart-selectable-bar" x="${x}" y="${y}" width="${barWidth}" height="${bHeight}" fill="#1E70EB" stroke="#1F2937" stroke-width="1" data-chart-index="${index}" data-chart-series="rating" tabindex="0" role="button" aria-label="${title}, điểm đánh giá ${score.toFixed(1)}" style="animation-delay: ${delay}s;">
            <title>${title}: ${score} sao</title>
          </rect>
        </g>
      `;
    });

    container.innerHTML = `
      <div style="width: 100%;">
        <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width: 100%; height: auto; display: block;">
          ${yLinesHtml}
          <!-- Axes -->
          <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" stroke="#1F2937" stroke-width="1.2" />
          <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${svgWidth - padding.right}" y2="${padding.top + chartHeight}" stroke="#1F2937" stroke-width="1.2" />
          ${barsHtml}
        </svg>
      </div>
    `;
    bindChartBarSelection(container, data, onBarClick);
  },

  /**
   * Render Horizontal Bar Chart (MH-28 Bottom - Top 5 Clubs) with smooth growth animation
   */
  renderHorizontalBarChart(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
      data = [],
      maxVal = 1300
    } = options;

    if (!data.length) {
      container.textContent = 'Chưa có dữ liệu để hiển thị.';
      return;
    }

    let barsHtml = '';
    data.forEach((item, index) => {
      const pct = (item.value / maxVal) * 100;
      barsHtml += `
        <div class="h-bar-row" style="display: flex; align-items: center; margin-bottom: 12px; gap: 16px;">
          <div style="width: 170px; min-width: 170px; font-size: 14px; color: #1F2937; font-weight: 500;">${escapeChartText(item.label)}</div>
          <div style="flex: 1; background-color: #F3F4F6; border-radius: 2px; height: 26px; position: relative; overflow: hidden;">
            <div class="h-bar-animated"
                 style="width: ${pct}%; background-color: #1E70EB; height: 100%; border-radius: 2px; display: flex; align-items: center; padding-left: 10px; color: #FFFFFF; font-size: 13px; font-weight: 600; animation-delay: ${index * 0.08}s;">
              ${item.value}
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="horizontal-bars-wrapper" style="padding-top: 10px;">
        ${barsHtml}
      </div>
    `;

  },

  renderDualHorizontalBarChart(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const {
      data = [],
      maxParticipants = 1,
      participantLabel = 'Lượt sinh viên tham gia',
      rateLabel = 'Tỷ lệ tham gia'
    } = options;

    if (!data.length) {
      container.textContent = 'Chưa có dữ liệu để hiển thị.';
      return;
    }

    const safeMaxParticipants = Math.max(1, Number(maxParticipants) || 1);
    const bars = data.map(item => {
      const participants = Number(item.participants) || 0;
      const rate = Number(item.rate) || 0;
      const participantWidth = Math.min(100, participants / safeMaxParticipants * 100);
      const rateWidth = Math.min(100, Math.max(0, rate));
      const name = escapeChartText(item.label);
      return `
        <div class="dual-h-bar-row">
          <div class="dual-h-bar-name">${name}</div>
          <div class="dual-h-bar-metrics">
            <div class="dual-h-bar-metric">
              <span class="dual-h-bar-label">${participantLabel}</span>
              <div class="dual-h-bar-track" role="img" aria-label="${name}: ${participants} ${participantLabel}">
                <div class="dual-h-bar-fill dual-h-bar-fill-primary" style="width: ${participantWidth}%;"></div>
              </div>
              <span class="dual-h-bar-value">${participants}</span>
            </div>
            <div class="dual-h-bar-metric">
              <span class="dual-h-bar-label">${rateLabel}</span>
              <div class="dual-h-bar-track" role="img" aria-label="${name}: ${rate.toFixed(1)}% ${rateLabel}">
                <div class="dual-h-bar-fill dual-h-bar-fill-secondary" style="width: ${rateWidth}%;"></div>
              </div>
              <span class="dual-h-bar-value">${rate.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `<div class="dual-horizontal-bars">${bars}</div>`;
  }
};
