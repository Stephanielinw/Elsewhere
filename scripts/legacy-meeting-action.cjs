// Immediate-meeting command is intentionally no longer exposed in the attachment
// drawer. Keep the existing command-level safety regressions separate from
// actual UI coverage of the remaining offline-round entry.
module.exports = async function invokeLegacyMeeting(page, times=1) {
  await page.evaluate(times=>{
    for(let i=0;i<times;i++){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.action='meet';
      document.querySelector('#app').append(button);
      button.click();
      button.remove();
    }
  },times);
};
