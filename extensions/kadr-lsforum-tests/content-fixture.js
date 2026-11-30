module.exports = function addContentBlocks() {
  const rt = document.querySelector('article .cPost_contentWrap .ipsType_richText, article .ipsComment_content .ipsType_richText');
  if (!rt || rt.querySelector('[data-kadr-fixture]')) return 0;
  const box = document.createElement('div');
  box.setAttribute('data-kadr-fixture', '');
  box.innerHTML =
    '<blockquote class="ipsQuote" data-ipsquote=""><div class="ipsQuote_citation">Пользователь написал:</div><div class="ipsQuote_contents ipsClearfix"><p>Цитата из другого поста, пара строк текста, чтобы было видно полосу слева и углы.</p></div></blockquote>' +
    '<p>&nbsp;</p>' +
    '<div class="ipsSpoiler" data-ipsspoiler=""><div class="ipsSpoiler_header ipsSpoiler_closed"><a href="#" data-action="toggleSpoiler">&nbsp;</a><span>Показать контент</span></div><div class="ipsSpoiler_contents ipsClearfix" style="display: none;"><p>Скрытый текст</p></div></div>' +
    '<p>&nbsp;</p>' +
    '<div class="ipsSpoiler" data-ipsspoiler=""><div class="ipsSpoiler_header ipsSpoiler_open"><a href="#" data-action="toggleSpoiler">&nbsp;</a><span>Скрыть контент</span></div><div class="ipsSpoiler_contents ipsClearfix"><p>Открытый спойлер с текстом внутри.</p></div></div>' +
    '<p>&nbsp;</p>' +
    '<pre class="ipsCode">распаковать-chrome://extensions-режим разработчика</pre>';
  rt.prepend(box);
  return 4;
};
