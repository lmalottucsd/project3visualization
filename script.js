const width = 960;
const height = 600;

const svg = d3.select("#map")
  .append("svg")
  .attr("width", width)
  .attr("height", height);

// Define projection & path
const projection = d3.geoNaturalEarth1()
  .scale(170)
  .translate([width / 2, height / 2]);

const path = d3.geoPath(projection);

// Tooltip
const tooltip = d3.select("#tooltip");

Promise.all([
  d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"),
  d3.csv("pr_pct_change_grid.csv")
]).then(([world, data]) => {

  // 🗺️ Draw the world map background
  const countries = topojson.feature(world, world.objects.countries).features;

  svg.selectAll("path")
    .data(countries)
    .enter()
    .append("path")
    .attr("d", path)
    .attr("fill", "#f9f9f9")
    .attr("stroke", "#ccc")
    .attr("stroke-width", 0.5);

  // 🧭 Parse and clean data
  data.forEach(d => {
    d.lat = +d.lat || +d.latitude;
    d.lon = +d.lon || +d.longitude;
    d.pr_change = +d.pr_change || +d.pct_change;
  });

  const validData = data.filter(d =>
    !isNaN(d.lat) && !isNaN(d.lon) && !isNaN(d.pr_change)
  );

  const extent = d3.extent(validData, d => d.pr_change);
  const colorScale = d3.scaleSequential(d3.interpolateRdBu)
    .domain([extent[1], extent[0]]); // red = drier, blue = wetter

  // 🟢 Add invisible points for hover interaction
  svg.selectAll("circle")
    .data(validData)
    .enter()
    .append("circle")
    .attr("cx", d => projection([d.lon, d.lat])[0])
    .attr("cy", d => projection([d.lon, d.lat])[1])
    .attr("r", 2.2)
    .attr("fill", "transparent")
    .attr("stroke", "none")
    .attr("opacity", 0.9)
    .on("mouseover", function(event, d) {
      // Show color fill on hover
      d3.select(this)
        .attr("fill", colorScale(d.pr_change))
        .attr("r", 4);

      // Tooltip
      tooltip
        .classed("hidden", false)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      tooltip.select("#value").text(d.pr_change.toFixed(2) + "%");
    })
    .on("mouseout", function() {
      // Fade back to blank
      d3.select(this)
        .attr("fill", "transparent")
        .attr("r", 2.2);

      tooltip.classed("hidden", true);
    });
});
