const about = (req, res) => {
  res.render('about', { title: 'About SmartDine' });
};

module.exports={about};