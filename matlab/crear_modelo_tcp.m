function model = crear_modelo_tcp(showModel)
% Native Instrument Control Toolbox blocks. No physics or PID inside the app.
% Replace the initial P controller with the student's design.
if nargin==0, showModel=true; end
model='Estabiliza_TCP_Bola';
if bdIsLoaded(model), if showModel, open_system(model); end; return; end
load_system('instrumentlib'); new_system(model);
workspace=get_param(model,'ModelWorkspace');
assignin(workspace,'Kp',0.5); assignin(workspace,'u0',0.6); assignin(workspace,'r',0.5);
add_block('instrumentlib/TCP//IP Receive',[model '/Mediciones'], ...
 'Host','127.0.0.1','Port','5052','ByteOrder','little-endian', ...
 'DataSize','[3 1]','DataType','double','EnableBlockingMode','on','Timeout','10', ...
 'Priority','1','Position',[40 190 170 250]);
% Default sample time is 0.01 s; explicitly set the installed block parameter.
params=get_param([model '/Mediciones'],'DialogParameters');
if isfield(params,'SampleTime'),set_param([model '/Mediciones'],'SampleTime','0.01');
else,error('Revisa el nombre del parametro de muestreo del bloque Receive en esta version.');end
add_block('simulink/Signal Routing/Demux',[model '/Datos'],'Outputs','3','Position',[215 185 220 270]);
add_block('simulink/Sources/Constant',[model '/Referencia'],'Value','r','SampleTime','0.01','Position',[40 55 100 85]);
add_block('simulink/Math Operations/Sum',[model '/Error'],'Inputs','+-','Position',[260 55 285 90]);
add_block('simulink/Math Operations/Gain',[model '/Controlador_P'],'Gain','Kp','Position',[330 55 390 90]);
add_block('simulink/Sources/Constant',[model '/Sesgo'],'Value','u0','SampleTime','0.01','Position',[330 120 390 150]);
add_block('simulink/Math Operations/Sum',[model '/Mando'],'Inputs','++','Position',[440 55 465 90]);
add_block('simulink/Discontinuities/Saturation',[model '/Limite_actuador'],'LowerLimit','0','UpperLimit','1','Position',[510 55 580 90]);
add_block('simulink/Signal Routing/Mux',[model '/Paquete'],'Inputs','2','Position',[630 55 635 115]);
add_block('instrumentlib/TCP//IP Send',[model '/Mando_TCP'], ...
 'Host','127.0.0.1','Port','5051','ByteOrder','little-endian','EnableBlockingMode','on', ...
 'Timeout','10','Priority','2','Position',[690 65 810 110]);
add_block('simulink/Sinks/To Workspace',[model '/Registro'],'VariableName','mediciones','SaveFormat','Timeseries','Position',[260 300 355 335]);
add_block('simulink/Signal Routing/Mux',[model '/Comparar'],'Inputs','2','Position',[440 200 445 260]);
add_block('simulink/Sinks/Scope',[model '/Altura_y_referencia'],'Position',[510 210 560 250]);
add_block('simulink/Sinks/Terminator',[model '/Tiempo'],'Position',[260 180 280 200]);
add_block('simulink/Sinks/Terminator',[model '/Velocidad'],'Position',[260 260 280 280]);
lines={'Mediciones/1','Datos/1';'Mediciones/1','Registro/1';'Datos/1','Tiempo/1';'Datos/2','Error/2';'Datos/2','Comparar/1';'Datos/3','Velocidad/1';'Referencia/1','Error/1';'Referencia/1','Paquete/2';'Referencia/1','Comparar/2';'Error/1','Controlador_P/1';'Controlador_P/1','Mando/1';'Sesgo/1','Mando/2';'Mando/1','Limite_actuador/1';'Limite_actuador/1','Paquete/1';'Paquete/1','Mando_TCP/1';'Comparar/1','Altura_y_referencia/1'};
for i=1:size(lines,1),add_line(model,lines{i,1},lines{i,2},'autorouting','on');end
set_param(model,'SolverType','Fixed-step','Solver','FixedStepDiscrete','FixedStep','0.01','StopTime','20','ReturnWorkspaceOutputs','on');
annotation=Simulink.Annotation(model,'Prueba inicial P + sesgo, NO ajuste recomendado. Disenar el controlador. Receive antes de Send. App en Automatico TCP Send/Receive. Ts = 0.01 s.');
annotation.Position=[40 365];
if showModel,open_system(model);end
end
