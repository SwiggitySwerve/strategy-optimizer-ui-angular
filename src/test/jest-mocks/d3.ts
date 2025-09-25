export default {
  select: () => ({
    append: () => ({
      attr: () => ({
        style: () => ({ on: () => ({ remove: () => {} }) })
      })
    })
  }),
  scaleLinear: () => ({ domain: () => ({ range: () => ({}) }) }),
  scaleBand: () => ({ domain: () => ({ range: () => ({ padding: () => ({}) }) }) }),
  axisBottom: () => ({ scale: () => ({}) }),
  axisLeft: () => ({ scale: () => ({}) })
};

