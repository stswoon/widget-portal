<#import "/templates/system/common/cms.ftl" as cms />
<nav class="nexus-widget nexus-menu">
  <@cms.renderRepeatGroup $field="menu_o"; item, index>
    <@cms.a $model=item $field="title_s" $index=index href="${item.url_s!''}">${item.title_s!''}</@cms.a>
  </@cms.renderRepeatGroup>
</nav>
