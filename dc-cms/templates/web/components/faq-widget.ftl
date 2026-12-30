<#import "/templates/system/common/cms.ftl" as cms />
<section class="nexus-widget nexus-faq">
  <@cms.renderRepeatGroup $field="items_o"; item, index>
    <div>
      <@cms.h3 $model=item $field="question_s" $index=index>${item.question_s!''}</@cms.h3>
      <@cms.p $model=item $field="answer_t" $index=index>${item.answer_t!''}</@cms.p>
    </div>
  </@cms.renderRepeatGroup>
</section>
