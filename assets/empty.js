// ATLAS_EMPTY — Replace this scaffold, including this marker, with the place's own choreography.
// All positions are original image pixels.
// ctx = {g, config, features, picture, clock, dt, selected, elapsed, reduced, state, at,
//        chapter, since, auto, view:{x,y,w,h}}. State survives navigation.
window.placeLife={
  enter(ctx){ /* On arrival, read earlier choices. Keep this safe to revisit. */ },
  update(ctx){ /* Advance the whole world by ctx.dt, even outside the current view. */ },
  select(ctx){ /* Update local state, e.g. raise a sail or unlock a lamp. */ },
  draw(ctx){ /* Paint ground effects and moving objects before the sprite layer. */ },
  front(ctx){ /* Paint near details and masks after the sprite layer. */ }
};
