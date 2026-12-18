import reveal from './reveal'
import split from './split'
import tilt from './tilt'
import magnetic from './magnetic'
import parallax from './parallax'

export default {
  install(app) {
    app.directive('reveal', reveal)
    app.directive('split', split)
    app.directive('tilt', tilt)
    app.directive('magnetic', magnetic)
    app.directive('parallax', parallax)
  },
}
