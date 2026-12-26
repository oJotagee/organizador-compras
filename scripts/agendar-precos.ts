import { parseArgs } from 'node:util'
import { parseSchedule } from '@/lib/schedule'

const TASK = 'Compras da semana - precos'

const { values } = parseArgs({
  options: {
    dia: { type: 'string', default: 'quarta' },
    hora: { type: 'string', default: '21:00' },
    remover: { type: 'boolean', default: false },
  },
})

function stop(message: string): never {
  console.error(message)

  process.exit(1)
}

if (process.platform !== 'win32') stop('O agendamento só funciona no Windows.')

const schedule = parseSchedule(values.dia, values.hora)

if (!schedule) stop('Use um dia da semana e uma hora, como: --dia quarta --hora 21:00')

const install = `
$action = New-ScheduledTaskAction -Execute $env:BUN_PATH -Argument 'run precos' -WorkingDirectory $env:PROJECT_PATH
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek ${schedule.weekday} -At '${schedule.hour}'
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 2)
$user = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive
Register-ScheduledTask -TaskName '${TASK}' -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null`

const remove = `Unregister-ScheduledTask -TaskName '${TASK}' -Confirm:$false`

const { exitCode, stderr } = Bun.spawnSync(
  [
    'powershell',
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    `$ErrorActionPreference = 'Stop'\n${values.remover ? remove : install}`,
  ],
  { env: { ...process.env, BUN_PATH: process.execPath, PROJECT_PATH: process.cwd() } },
)

if (exitCode) stop(`O Agendador recusou. Nada mudou.\n${stderr.toString()}`)

console.log(
  values.remover
    ? 'Verificação semanal removida.'
    : `Verificação marcada: toda ${values.dia}, às ${values.hora}, com o computador ligado e você conectado.`,
)
