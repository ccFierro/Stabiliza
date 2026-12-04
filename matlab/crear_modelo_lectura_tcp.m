function model=crear_modelo_lectura_tcp()
% First lesson: only TCP/IP Receive, Demux and Scope. No Send required.
model='Estabiliza_Solo_Lectura';
if bdIsLoaded(model),open_system(model);return;end
load_system('instrumentlib');new_system(model);
add_block('instrumentlib/TCP//IP Receive',[model '/Mediciones'], ...
 'Host','127.0.0.1','Port','5052','ByteOrder','little-endian','DataSize','[3 1]', ...
 'DataType','double','EnableBlockingMode','on','Timeout','10','SampleTime','0.01', ...
 'Position',[40 70 180 130]);
add_block('simulink/Signal Routing/Demux',[model '/Datos'],'Outputs','3','Position',[240 60 245 160]);
add_block('simulink/Sinks/Scope',[model '/Altura'],'Position',[340 95 390 125]);
add_block('simulink/Sinks/Terminator',[model '/Tiempo'],'Position',[340 55 360 75]);
add_block('simulink/Sinks/Terminator',[model '/Velocidad'],'Position',[340 145 360 165]);
add_line(model,'Mediciones/1','Datos/1');add_line(model,'Datos/1','Tiempo/1');add_line(model,'Datos/2','Altura/1');add_line(model,'Datos/3','Velocidad/1');
set_param(model,'SolverType','Fixed-step','Solver','FixedStepDiscrete','FixedStep','0.01','StopTime','10');
open_system(model);
end
