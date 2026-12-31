"""Synthetic binary FIT roundtrip through the pinned official Garmin SDK."""
import io,zipfile
from garmin_fit_sdk import Encoder
from garmin_fit_sdk.profile import Profile
from sensors.garmin_trail_fit import decode_zip
from sensors.trail_performance import analyse

enc=Encoder();m=Profile['mesg_num'];t=1100000000

def emit(name,**fields):enc.write_mesg(dict(mesg_num=m[name],**fields))
emit('FILE_ID',type='activity',manufacturer='development',product=42,time_created=t,serial_number=98765)
emit('EVENT',timestamp=t,event='timer',event_type='start')
for i in range(121):
    emit('RECORD',timestamp=t+i,distance=i*3,enhanced_speed=3.0,heart_rate=135,cadence=83,power=380 if 40<=i<45 else 220,enhanced_altitude=100+i*.15,vertical_oscillation=82,stance_time=240,step_length=1100)
emit('EVENT',timestamp=t+120,event='timer',event_type='stop_all')
emit('LAP',message_index=0,timestamp=t+120,start_time=t,total_elapsed_time=120,total_timer_time=120,total_distance=360)
emit('SESSION',message_index=0,timestamp=t+120,start_time=t,total_elapsed_time=120,total_timer_time=120,sport='running',sub_sport='generic',first_lap_index=0,num_laps=1)
emit('ACTIVITY',timestamp=t+120,total_timer_time=120,num_sessions=1,local_timestamp=t+120)
raw=enc.close();z=io.BytesIO()
with zipfile.ZipFile(z,'w') as f:f.writestr('synthetic.fit',bytes(raw))
msg=decode_zip(z.getvalue());x=analyse(msg,'999','2026-12-31','running')
assert x['seconds']==120,x['seconds'];assert x['curve']['5']['p']==380,x['curve'];assert x['curve']['10']['p']==300,x['curve'];assert x['metrics']['cadence'][0]/x['metrics']['cadence'][1]==166
# SDK engineering scales are verified on actual binary messages, not guessed from summary.
assert abs(x['metrics']['step'][0]/x['metrics']['step'][1]-1.1)<.01,x['metrics'];assert x['metrics']['vo'][0]/x['metrics']['vo'][1]==82;assert x['metrics']['gct'][0]/x['metrics']['gct'][1]==240
print('FIT binary round-trip OK · actual SDK decoder, active timer, moving window, cadence and dynamics scales')
