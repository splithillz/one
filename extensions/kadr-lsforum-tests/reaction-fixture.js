module.exports = function addReactionButtons() {
  const IMG = 'https://forum.ls-project.com/uploads/reactions/heart.png';
  const types = (reacted) => {
    const d = document.createElement('div');
    d.className = 'ipsReact_types';
    d.setAttribute('data-role', 'reactionInteraction');
    d.setAttribute('data-kadr-fixture', '');
    d.innerHTML = '<ul>' + [ 'Like', 'Haha', 'Sad' ].map((n) => '<li class="ipsReact_reactType" data-role="reactType"><a href="#" class="ipsReact_reaction" data-role="reaction"><img src="' + IMG + '" alt="' + n + '"><span class="ipsReact_name">' + n + '</span></a></li>').join('') + '</ul>'
      + '<div class="ipsReact_button' + (reacted ? ' ipsReact_reacted' : '') + '" data-action="reactLaunch"><a href="#" class="ipsReact_reaction" data-role="reaction"><img src="' + IMG + '" alt="Like"><span class="ipsReact_name">Like</span></a></div>';
    return d;
  };
  if (document.querySelector('.ipsReact_types:not([data-kadr-fixture])')) return 0;
  let n = 0;
  document.querySelectorAll('.ipsReact_blurb').forEach((b, i) => {
    if (b.nextElementSibling && b.nextElementSibling.classList.contains('ipsReact_types')) return;
    b.after(types(i % 2 === 1));
    n++;
  });
  return n;
};
